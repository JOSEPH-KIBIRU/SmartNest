import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  categories: defineTable({
    name: v.string(),
    nameSwahili: v.string(),
    slug: v.string(),
    icon: v.optional(v.string()),
    description: v.optional(v.string()),
    metaTitle: v.optional(v.string()),
    metaDescription: v.optional(v.string()),
    parentId: v.optional(v.id("categories")),
    sortOrder: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_parent", ["parentId"]),

  products: defineTable({
    name: v.string(),
    slug: v.optional(v.string()),
    description: v.string(),
    price: v.number(),
    compareAtPrice: v.optional(v.number()),
    categoryId: v.id("categories"),
    images: v.array(v.string()),
    attributes: v.optional(v.record(v.string(), v.any())),
    inventory: v.number(),
    lowStockThreshold: v.optional(v.number()),
    rating: v.optional(v.number()),
    reviewCount: v.optional(v.number()),
    isActive: v.boolean(),
    tags: v.optional(v.array(v.string())),
    // SEO overrides. When absent, the storefront derives metadata from the
    // name and description.
    metaTitle: v.optional(v.string()),
    metaDescription: v.optional(v.string()),
    brand: v.optional(v.string()),
    garmentType: v.optional(v.string()),
    condition: v.optional(
      v.union(
        v.literal("new"),
        v.literal("refurbished"),
        v.literal("used"),
      ),
    ),
    createdAt: v.number(),
    updatedAt: v.optional(v.number()),
  })
    .index("by_category", ["categoryId"])
    .index("by_active", ["isActive"])
    .index("by_active_and_category", ["isActive", "categoryId"])
    .index("by_slug", ["slug"])
    .searchIndex("search_name", {
      searchField: "name",
      filterFields: ["isActive"],
    }),

  orders: defineTable({
    userId: v.string(),
    items: v.array(v.object({
      productId: v.id("products"),
      name: v.string(),
      price: v.number(),
      quantity: v.number(),
      image: v.string(),
      attributes: v.optional(v.record(v.string(), v.any())),
    })),
    subtotal: v.optional(v.number()),
    shipping: v.optional(v.number()),
    tax: v.optional(v.number()),
    total: v.number(),
    customerEmail: v.optional(v.string()),
    status: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("processing"),
      v.literal("shipped"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
    shippingAddress: v.object({
      name: v.string(),
      phone: v.string(),
      address: v.string(),
      city: v.string(),
      region: v.string(),
      notes: v.optional(v.string()),
    }),
    paymentIntentId: v.optional(v.string()),
    paymentMethod: v.optional(
      v.union(
        v.literal("cod"),
        v.literal("mpesa"),
        v.literal("stripe"),
        v.literal("unknown"),
      ),
    ),
    paymentStatus: v.optional(
      v.union(
        v.literal("unpaid"),
        v.literal("paid"),
        v.literal("refunded"),
      ),
    ),
    orderNumber: v.optional(v.string()),
    idempotencyKey: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_createdAt", ["createdAt"])
    .index("by_orderNumber", ["orderNumber"])
    .index("by_user_and_idempotencyKey", ["userId", "idempotencyKey"]),

  users: defineTable({
    // Profile fields. Email/name/auth0Id are optional because Convex Auth
    // stores credentials and verified addresses in its own components, and
    // legacy Auth0 users are kept around as optional data.
    email: v.optional(v.string()),
    name: v.optional(v.string()),
    role: v.union(v.literal("customer"), v.literal("admin")),
    phone: v.optional(v.string()),
    address: v.optional(v.string()),
    city: v.optional(v.string()),
    region: v.optional(v.string()),
    postalCode: v.optional(v.string()),
    avatar: v.optional(v.string()),
    auth0Id: v.optional(v.string()),
    createdAt: v.optional(v.number()),
    updatedAt: v.optional(v.number()),
  })
    .index("by_auth0Id", ["auth0Id"])
    .index("by_email", ["email"])
    .index("by_role", ["role"]),

  // NEW: Favorites/Wishlist Table
  favorites: defineTable({
    userId: v.string(),
    productId: v.id("products"),
    addedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_product", ["userId", "productId"]),
});