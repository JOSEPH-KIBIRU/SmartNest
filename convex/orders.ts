import { mutation, query } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { requireAdmin, requireUser } from "./lib/auth";
import { calculateTotals } from "./lib/pricing";

const MAX_LINES = 50;
const MAX_QUANTITY = 99;

const orderStatus = v.union(
  v.literal("pending"),
  v.literal("paid"),
  v.literal("processing"),
  v.literal("shipped"),
  v.literal("delivered"),
  v.literal("cancelled"),
);

const cartItemValidator = v.object({
  productId: v.id("products"),
  quantity: v.number(),
  attributes: v.optional(v.record(v.string(), v.any())),
});

const shippingAddressValidator = v.object({
  name: v.string(),
  phone: v.string(),
  address: v.string(),
  city: v.string(),
  region: v.string(),
  notes: v.optional(v.string()),
});

/** Statuses an order may move to from a given status. */
const ALLOWED_TRANSITIONS: Record<Doc<"orders">["status"], Doc<"orders">["status"][]> = {
  pending: ["paid", "processing", "cancelled"],
  paid: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

function assertQuantity(quantity: number): void {
  if (
    !Number.isFinite(quantity) ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_QUANTITY
  ) {
    throw new ConvexError(
      `Quantity must be a whole number between 1 and ${MAX_QUANTITY}.`,
    );
  }
}

function assertAddress(address: {
  name: string;
  phone: string;
  address: string;
  city: string;
  region: string;
  notes?: string;
}): void {
  const required: Array<[string, string, number]> = [
    ["name", address.name, 120],
    ["phone", address.phone, 32],
    ["address", address.address, 300],
    ["city", address.city, 80],
    ["region", address.region, 80],
  ];
  for (const [label, value, max] of required) {
    if (value.trim().length === 0) {
      throw new ConvexError(`${label} is required.`);
    }
    if (value.trim().length > max) {
      throw new ConvexError(`${label} is too long.`);
    }
  }
  if (address.notes !== undefined && address.notes.length > 1000) {
    throw new ConvexError("Order notes are too long.");
  }
}

async function generateOrderNumber(ctx: MutationCtx): Promise<string> {
  const now = new Date();
  const stamp = [
    String(now.getFullYear()).slice(-2),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const suffix = Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()
      .padEnd(4, "0");
    const candidate = `SN-${stamp}-${suffix}`;
    const existing = await ctx.db
      .query("orders")
      .withIndex("by_orderNumber", (q) => q.eq("orderNumber", candidate))
      .take(1);
    if (existing.length === 0) return candidate;
  }
  throw new ConvexError("Could not allocate an order number. Try again.");
}

/**
 * Price a cart from the database without creating an order. Used by checkout
 * to display authoritative totals before submission.
 */
export const quote = query({
  args: { items: v.array(cartItemValidator) },
  handler: async (ctx, args) => {
    if (args.items.length === 0 || args.items.length > MAX_LINES) {
      throw new ConvexError("Your cart is empty or too large.");
    }

    let subtotal = 0;
    let allAvailable = true;
    const lines = [];

    for (const item of args.items) {
      assertQuantity(item.quantity);
      const product = await ctx.db.get(item.productId);
      const available =
        product !== null &&
        product.isActive &&
        product.inventory >= item.quantity;

      const price = product?.price ?? 0;
      if (!available) allAvailable = false;
      if (product !== null && product.isActive) {
        subtotal += price * item.quantity;
      }

      lines.push({
        productId: item.productId,
        name: product?.name ?? "Unavailable product",
        price,
        quantity: item.quantity,
        image: product?.images[0] ?? "",
        available,
        inventory: product?.inventory ?? 0,
        lineTotal: price * item.quantity,
      });
    }

    return {
      lines,
      allAvailable,
      ...calculateTotals(subtotal),
    };
  },
});

/**
 * Create an order. Prices, totals, and the user identity are all derived on
 * the server; nothing money-related is accepted from the client.
 */
export const create = mutation({
  args: {
    items: v.array(cartItemValidator),
    shippingAddress: shippingAddressValidator,
    customerEmail: v.optional(v.string()),
    clientRequestId: v.optional(v.string()),
    paymentMethod: v.optional(
      v.union(
        v.literal("cod"),
        v.literal("mpesa"),
        v.literal("stripe"),
        v.literal("unknown"),
      ),
    ),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    assertAddress(args.shippingAddress);

    if (args.items.length === 0 || args.items.length > MAX_LINES) {
      throw new ConvexError("Your cart is empty or too large.");
    }

    const requestId = args.clientRequestId?.trim();
    if (requestId !== undefined && requestId.length > 100) {
      throw new ConvexError("Invalid checkout session.");
    }

    // Idempotency: a repeated submit returns the order that already exists.
    if (requestId !== undefined && requestId.length > 0) {
      const existing = await ctx.db
        .query("orders")
        .withIndex("by_user_and_idempotencyKey", (q) =>
          q.eq("userId", user._id).eq("idempotencyKey", requestId),
        )
        .take(1);
      if (existing.length > 0) {
        const order = existing[0];
        return {
          orderId: order._id,
          orderNumber: order.orderNumber ?? order._id.slice(-8),
          total: order.total,
          deduplicated: true,
        };
      }
    }

    // Bound how much stock one account can hold with unpaid COD orders.
    const recentOrders = await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(50);
    const openOrders = recentOrders.filter(
      (order) =>
        order.status === "pending" ||
        order.status === "paid" ||
        order.status === "processing",
    );
    if (openOrders.length >= 5) {
      throw new ConvexError(
        "You already have several open orders. Wait for one to be completed or contact support.",
      );
    }

    // Merge duplicate lines for the same product.
    const merged = new Map<
      Id<"products">,
      { quantity: number; attributes?: Record<string, unknown> }
    >();
    for (const item of args.items) {
      assertQuantity(item.quantity);
      const current = merged.get(item.productId);
      if (current) {
        current.quantity += item.quantity;
        if (current.quantity > MAX_QUANTITY) {
          throw new ConvexError("Too many units of one product.");
        }
      } else {
        merged.set(item.productId, {
          quantity: item.quantity,
          attributes: item.attributes,
        });
      }
    }

    // Validate stock and snapshot prices from the database.
    const products = new Map<Id<"products">, Doc<"products">>();
    const pricedItems: Doc<"orders">["items"] = [];
    let subtotal = 0;

    for (const [productId, line] of merged) {
      const product = await ctx.db.get(productId);
      if (product === null || !product.isActive) {
        throw new ConvexError(
          "One of the products in your cart is no longer available.",
        );
      }
      if (product.inventory < line.quantity) {
        throw new ConvexError(
          `${product.name} has only ${product.inventory} left in stock.`,
        );
      }
      products.set(productId, product);
      pricedItems.push({
        productId,
        name: product.name,
        price: product.price,
        quantity: line.quantity,
        image: product.images[0] ?? "",
        attributes: line.attributes,
      });
      subtotal += product.price * line.quantity;
    }

    const totals = calculateTotals(subtotal);
    const orderNumber = await generateOrderNumber(ctx);

    // Decrement inventory inside the same transaction as the order insert.
    for (const [productId, line] of merged) {
      const product = products.get(productId)!;
      await ctx.db.patch(productId, {
        inventory: product.inventory - line.quantity,
        updatedAt: Date.now(),
      });
    }

    const orderId = await ctx.db.insert("orders", {
      userId: user._id,
      orderNumber,
      idempotencyKey: requestId || undefined,
      items: pricedItems,
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      tax: totals.tax,
      total: totals.total,
      customerEmail:
        args.customerEmail?.trim().slice(0, 254) || user.email,
      status: "pending",
      paymentMethod: args.paymentMethod ?? "cod",
      paymentStatus: "unpaid",
      shippingAddress: {
        ...args.shippingAddress,
        name: args.shippingAddress.name.trim(),
        phone: args.shippingAddress.phone.trim(),
        address: args.shippingAddress.address.trim(),
        city: args.shippingAddress.city.trim(),
        region: args.shippingAddress.region.trim(),
        notes: args.shippingAddress.notes?.trim() || undefined,
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return {
      orderId,
      orderNumber,
      total: totals.total,
      deduplicated: false,
    };
  },
});

/** The signed-in user's orders, newest first. */
export const getByUser = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    return await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(100);
  },
});

/** A single order. Owners can read their own; admins can read any. */
export const getById = query({
  args: { id: v.id("orders") },
  handler: async (ctx, { id }) => {
    const user = await requireUser(ctx);
    const order = await ctx.db.get(id);
    if (order === null) return null;
    if (order.userId !== user._id && user.role !== "admin") {
      throw new ConvexError("You do not have permission to view this order.");
    }
    return order;
  },
});

/** Admin order list, newest first. */
export const getAll = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const limit = Math.min(Math.max(Math.floor(args.limit ?? 200), 1), 500);
    return await ctx.db.query("orders").order("desc").take(limit);
  },
});

/** Admin-only status update with explicit transition rules. */
export const updateStatus = mutation({
  args: {
    id: v.id("orders"),
    status: orderStatus,
  },
  handler: async (ctx, { id, status }) => {
    await requireAdmin(ctx);
    const order = await ctx.db.get(id);
    if (order === null) throw new ConvexError("Order not found.");

    if (order.status === status) return id;

    const allowed = ALLOWED_TRANSITIONS[order.status];
    if (!allowed.includes(status)) {
      throw new ConvexError(
        `An order cannot move from ${order.status} to ${status}.`,
      );
    }

    // Restore stock once, when cancelling an order that had reserved it.
    if (status === "cancelled") {
      for (const item of order.items) {
        const product = await ctx.db.get(item.productId);
        if (product !== null) {
          await ctx.db.patch(item.productId, {
            inventory: product.inventory + item.quantity,
            updatedAt: Date.now(),
          });
        }
      }
    }

    const paymentStatus =
      status === "paid" || status === "delivered"
        ? ("paid" as const)
        : order.paymentStatus;

    await ctx.db.patch(id, {
      status,
      paymentStatus,
      updatedAt: Date.now(),
    });
    return id;
  },
});

/** Admin dashboard aggregates. */
export const getStats = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const orders = await ctx.db.query("orders").order("desc").take(5000);

    const totalOrders = orders.length;
    const billableOrders = orders.filter((order) => order.status !== "cancelled");
    const totalRevenue = billableOrders.reduce(
      (sum, order) => sum + (order.total || 0),
      0,
    );
    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    const completedOrders = orders.filter((o) => o.status === "delivered").length;

    const now = Date.now();
    const sixMonthsAgo = now - 6 * 30 * 24 * 60 * 60 * 1000;
    const ordersByMonth: Record<string, number> = {};
    for (const order of orders) {
      if (order.createdAt <= sixMonthsAgo) continue;
      const date = new Date(order.createdAt);
      const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
      ordersByMonth[monthKey] = (ordersByMonth[monthKey] || 0) + 1;
    }

    return {
      totalOrders,
      totalRevenue,
      pendingOrders,
      completedOrders,
      ordersByMonth,
      averageOrderValue:
        billableOrders.length > 0
          ? totalRevenue / billableOrders.length
          : 0,
    };
  },
});
