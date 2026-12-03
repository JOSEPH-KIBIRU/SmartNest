import {
  internalMutation,
  mutation,
  query,
} from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { requireAdmin } from "./lib/auth";
import { isValidSlug, slugify } from "./lib/slug";

const MAX_LIMIT = 200;
const MAX_IMAGES = 8;

function boundedLimit(value: number | undefined): number {
  const limit = Math.floor(value ?? 100);
  if (!Number.isFinite(limit)) return 100;
  return Math.min(Math.max(limit, 1), MAX_LIMIT);
}

function assertPrice(value: number): void {
  if (!Number.isFinite(value) || value < 0 || !Number.isInteger(value)) {
    throw new ConvexError("Price must be a whole number of shillings.");
  }
}

function assertInventory(value: number): void {
  if (!Number.isFinite(value) || value < 0 || !Number.isInteger(value)) {
    throw new ConvexError("Inventory must be a whole number, zero or more.");
  }
}

function assertImages(images: string[]): void {
  if (images.length === 0) {
    throw new ConvexError("At least one product image is required.");
  }
  if (images.length > MAX_IMAGES) {
    throw new ConvexError(`A product can have at most ${MAX_IMAGES} images.`);
  }
  for (const image of images) {
    if (typeof image !== "string" || image.length > 2048) {
      throw new ConvexError("Invalid image URL.");
    }
  }
}

function assertSeoText(value: string | undefined, max: number): void {
  if (value !== undefined && value.length > max) {
    throw new ConvexError("An SEO field is too long.");
  }
}

async function slugIsTaken(
  ctx: MutationCtx,
  slug: string,
  exceptId?: string,
): Promise<boolean> {
  const existing = await ctx.db
    .query("products")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .take(1);
  return existing.length > 0 && existing[0]._id !== exceptId;
}

async function uniqueSlug(
  ctx: MutationCtx,
  base: string,
  exceptId?: string,
): Promise<string> {
  const normalized = slugify(base);
  let candidate = normalized;
  for (let suffix = 2; suffix <= 100; suffix += 1) {
    if (!(await slugIsTaken(ctx, candidate, exceptId))) return candidate;
    candidate = `${normalized}-${suffix}`;
  }
  throw new ConvexError("Could not create a unique product URL.");
}

/** Public catalogue: active products only. */
export const getAll = query({
  args: {
    categoryId: v.optional(v.id("categories")),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = boundedLimit(args.limit);
    if (args.categoryId) {
      return await ctx.db
        .query("products")
        .withIndex("by_active_and_category", (q) =>
          q.eq("isActive", true).eq("categoryId", args.categoryId!),
        )
        .order("desc")
        .take(limit);
    }
    return await ctx.db
      .query("products")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .order("desc")
      .take(limit);
  },
});

/** Admin catalogue, including inactive products. */
export const adminList = query({
  args: {
    categoryId: v.optional(v.id("categories")),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const limit = boundedLimit(args.limit);
    if (args.categoryId) {
      return await ctx.db
        .query("products")
        .withIndex("by_category", (q) =>
          q.eq("categoryId", args.categoryId!),
        )
        .order("desc")
        .take(limit);
    }
    return await ctx.db.query("products").order("desc").take(limit);
  },
});

/** Public product lookup. Inactive products behave as not found. */
export const getById = query({
  args: { id: v.id("products") },
  handler: async (ctx, { id }) => {
    const product = await ctx.db.get(id);
    if (product === null || !product.isActive) return null;
    return product;
  },
});

/** Public product lookup by SEO slug. */
export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const product = await ctx.db
      .query("products")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .take(1);
    if (product.length === 0 || !product[0].isActive) return null;
    return product[0];
  },
});

/**
 * Accepts either a slug or a legacy Convex id so old shared links keep
 * working while new links use readable slugs.
 */
export const getBySlugOrId = query({
  args: { slugOrId: v.string() },
  handler: async (ctx, { slugOrId }) => {
    const bySlug = await ctx.db
      .query("products")
      .withIndex("by_slug", (q) => q.eq("slug", slugOrId))
      .take(1);
    if (bySlug.length > 0) {
      return bySlug[0].isActive ? bySlug[0] : null;
    }

    const id = ctx.db.normalizeId("products", slugOrId);
    if (id === null) return null;
    const product = await ctx.db.get(id);
    if (product === null || !product.isActive) return null;
    return product;
  },
});

/** Data for sitemap generation. Only active products with slugs. */
export const listForSitemap = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(
      Math.max(Math.floor(args.limit ?? 5000), 1),
      5000,
    );
    const products = await ctx.db
      .query("products")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .take(limit);
    return products
      .filter((product) => product.slug)
      .map((product) => ({
        slug: product.slug!,
        updatedAt: product.updatedAt ?? product.createdAt,
      }));
  },
});

/** Newest active products for the New Arrivals page and home rail. */
export const getNewArrivals = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(Math.max(Math.floor(args.limit ?? 12), 1), 60);
    return await ctx.db
      .query("products")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .order("desc")
      .take(limit);
  },
});

/** Active products with a compare-at price, ordered by discount. */
export const getDeals = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(Math.max(Math.floor(args.limit ?? 12), 1), 60);
    const products = await ctx.db
      .query("products")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .order("desc")
      .take(500);
    return products
      .filter(
        (product) =>
          product.compareAtPrice !== undefined &&
          product.compareAtPrice > product.price,
      )
      .sort((a, b) => {
        const aDiscount = (a.compareAtPrice! - a.price) / a.compareAtPrice!;
        const bDiscount = (b.compareAtPrice! - b.price) / b.compareAtPrice!;
        return bDiscount - aDiscount;
      })
      .slice(0, limit);
  },
});

/**
 * Products for a category, including its direct children. This lets top-level
 * pages like /category/fashion show products from women's, men's and kids'
 * clothing even though those are separate child categories.
 */
export const getByCategorySlug = query({
  args: {
    slug: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = Math.min(Math.max(Math.floor(args.limit ?? 60), 1), 200);
    const category = await ctx.db
      .query("categories")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (category === null) return { category: null, products: [] };

    const children = await ctx.db
      .query("categories")
      .withIndex("by_parent", (q) => q.eq("parentId", category._id))
      .take(100);

    const categoryIds = [category._id, ...children.map((child) => child._id)];
    const merged = new Map<string, Doc<"products">>();

    for (const categoryId of categoryIds) {
      const rows = await ctx.db
        .query("products")
        .withIndex("by_active_and_category", (q) =>
          q.eq("isActive", true).eq("categoryId", categoryId),
        )
        .order("desc")
        .take(limit);
      for (const row of rows) merged.set(row._id, row);
    }

    const products = [...merged.values()]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, limit);

    return { category, products };
  },
});

/** Products for the interactive clothing rail, grouped by garment type. */
export const getClothingRail = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(Math.max(Math.floor(args.limit ?? 200), 1), 300);
    const products = await ctx.db
      .query("products")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .order("desc")
      .take(500);
    return products
      .filter((product) => product.garmentType)
      .slice(0, limit);
  },
});

/** Admin product lookup, including inactive products. */
export const adminGetById = query({
  args: { id: v.id("products") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    return await ctx.db.get(id);
  },
});

export const search = query({
  args: { query: v.string() },
  handler: async (ctx, { query: searchQuery }) => {
    const q = searchQuery.trim();
    if (q.length === 0) return [];
    return await ctx.db
      .query("products")
      .withSearchIndex("search_name", (search) =>
        search.search("name", q).eq("isActive", true),
      )
      .take(20);
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    slug: v.optional(v.string()),
    description: v.string(),
    price: v.number(),
    categoryId: v.id("categories"),
    images: v.array(v.string()),
    inventory: v.number(),
    attributes: v.optional(v.record(v.string(), v.any())),
    lowStockThreshold: v.optional(v.number()),
    compareAtPrice: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
    isActive: v.optional(v.boolean()),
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
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    assertPrice(args.price);
    assertInventory(args.inventory);
    assertImages(args.images);
    if (args.compareAtPrice !== undefined) assertPrice(args.compareAtPrice);
    if (args.name.trim().length === 0) {
      throw new ConvexError("Product name is required.");
    }
    if (args.description.length > 5000) {
      throw new ConvexError("Product description is too long.");
    }
    if (args.lowStockThreshold !== undefined) {
      assertInventory(args.lowStockThreshold);
    }
    assertSeoText(args.metaTitle, 120);
    assertSeoText(args.metaDescription, 320);
    assertSeoText(args.brand, 80);

    const name = args.name.trim();
    const slug = await uniqueSlug(ctx, args.slug ? slugify(args.slug) : name);

    return await ctx.db.insert("products", {
      ...args,
      name,
      slug,
      condition: args.condition ?? "new",
      isActive: args.isActive ?? true,
      rating: 0,
      reviewCount: 0,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("products"),
    name: v.optional(v.string()),
    slug: v.optional(v.string()),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    categoryId: v.optional(v.id("categories")),
    images: v.optional(v.array(v.string())),
    inventory: v.optional(v.number()),
    attributes: v.optional(v.record(v.string(), v.any())),
    lowStockThreshold: v.optional(v.number()),
    compareAtPrice: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
    isActive: v.optional(v.boolean()),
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
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { id, ...updates } = args;

    const product = await ctx.db.get(id);
    if (product === null) throw new ConvexError("Product not found.");

    if (updates.price !== undefined) assertPrice(updates.price);
    if (updates.compareAtPrice !== undefined) {
      assertPrice(updates.compareAtPrice);
    }
    if (updates.inventory !== undefined) assertInventory(updates.inventory);
    if (updates.lowStockThreshold !== undefined) {
      assertInventory(updates.lowStockThreshold);
    }
    if (updates.images !== undefined) assertImages(updates.images);
    if (updates.name !== undefined && updates.name.trim().length === 0) {
      throw new ConvexError("Product name is required.");
    }
    assertSeoText(updates.metaTitle, 120);
    assertSeoText(updates.metaDescription, 320);
    assertSeoText(updates.brand, 80);

    const patch: Partial<Doc<"products">> = {
      ...updates,
      updatedAt: Date.now(),
    };
    if (updates.name !== undefined) patch.name = updates.name.trim();

    if (updates.slug !== undefined) {
      patch.slug = await uniqueSlug(ctx, slugify(updates.slug), id);
    } else if (!product.slug) {
      patch.slug = await uniqueSlug(
        ctx,
        updates.name ? updates.name.trim() : product.name,
        id,
      );
    }

    await ctx.db.patch(id, patch);
    return id;
  },
});

export const remove = mutation({
  args: { id: v.id("products") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const product = await ctx.db.get(id);
    if (product === null) throw new ConvexError("Product not found.");
    await ctx.db.delete(id);
    return id;
  },
});

export const updateInventory = mutation({
  args: {
    id: v.id("products"),
    inventory: v.number(),
  },
  handler: async (ctx, { id, inventory }) => {
    await requireAdmin(ctx);
    assertInventory(inventory);
    const product = await ctx.db.get(id);
    if (product === null) throw new ConvexError("Product not found.");
    await ctx.db.patch(id, { inventory, updatedAt: Date.now() });
    return id;
  },
});

/**
 * One-off migration for the catalogue revamp: moves the original home-goods
 * demo products into the new leaf categories and activates the two sample
 * laptops so every main section has products. Safe to run more than once.
 */
export const reassignDemoCategories = internalMutation({
  args: {},
  handler: async (ctx) => {
    const mapping: Array<{ name: string; categorySlug: string; image?: string }> = [
      { name: "Philips Airfryer - Healthy Frying with Up to 90% Less Fat", categorySlug: "small-appliances" },
      { name: "Smart Blender 500W", categorySlug: "small-appliances" },
      { name: "Stainless Steel Knife Set", categorySlug: "cookware" },
      { name: "Non-Stick Cookware Set", categorySlug: "cookware" },
      { name: "Luxury Towel Set", categorySlug: "bedding-bath" },
      { name: "Women's Ankara Dress", categorySlug: "womens-clothing" },
      { name: "Men's Classic Oxford Shirt", categorySlug: "mens-clothing" },
      { name: "Kids' School Uniform Set", categorySlug: "kids-clothing" },
      { name: "Wireless Earbuds Pro", categorySlug: "headphones-speakers" },
      {
        name: "HP EliteBook 840 G5 Intel Core i5 8th Gen 16GB RAM 512GB SSD 14 Inch FHD",
        categorySlug: "laptops",
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1200&q=80",
      },
      {
        name: "Lenovo ThinkPad T14 AMD Ryzen 5 8GB RAM 256GB SSD 14 Inch",
        categorySlug: "laptops",
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1200&q=80",
      },
    ];

    const products = await ctx.db.query("products").take(500);
    let updated = 0;

    for (const item of mapping) {
      const product = products.find((row) => row.name === item.name);
      if (!product) continue;
      const category = await ctx.db
        .query("categories")
        .withIndex("by_slug", (q) => q.eq("slug", item.categorySlug))
        .unique();
      if (!category) continue;

      await ctx.db.patch(product._id, {
        categoryId: category._id,
        ...(item.image ? { images: [item.image] } : {}),
        isActive: true,
        updatedAt: Date.now(),
      });
      updated += 1;
    }

    return { updated };
  },
});

/**
 * Adds a small demo fashion collection so the clothing rail and fashion
 * categories have enough products for the storefront revamp. Safe to re-run.
 */
export const seedFashionDemo = internalMutation({
  args: {},
  handler: async (ctx) => {
    const items = [
      {
        name: "Classic White Sneakers",
        categorySlug: "shoes",
        price: 3200,
        compareAtPrice: 4200,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=80",
        description: "Clean everyday sneakers with a cushioned sole and breathable upper.",
        attributes: { sizes: ["38", "39", "40", "41", "42", "43", "44"] },
        tags: ["sneakers", "shoes"],
      },
      {
        name: "Leather Tote Bag",
        categorySlug: "bags",
        price: 4500,
        image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=80",
        description: "Structured everyday tote with a spacious interior and shoulder straps.",
        attributes: { material: "PU Leather", color: "Tan" },
        tags: ["bag", "tote"],
      },
      {
        name: "Women's Summer Midi Dress",
        categorySlug: "womens-clothing",
        price: 3800,
        compareAtPrice: 4800,
        image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=900&q=80",
        description: "Lightweight midi dress for warm days, with a relaxed fit and soft drape.",
        attributes: { sizes: ["S", "M", "L", "XL"], material: "Cotton Blend" },
        tags: ["dress", "womens"],
      },
      {
        name: "Men's Denim Jacket",
        categorySlug: "mens-clothing",
        price: 5200,
        image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=900&q=80",
        description: "Classic denim jacket with button front and chest pockets.",
        attributes: { sizes: ["S", "M", "L", "XL", "XXL"], material: "Denim" },
        tags: ["jacket", "denim", "mens"],
      },
      {
        name: "Kids' Canvas Sneakers",
        categorySlug: "kids-clothing",
        price: 2200,
        image: "https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=900&q=80",
        description: "Durable canvas sneakers for school and play.",
        attributes: { sizes: ["28", "30", "32", "34", "36"] },
        tags: ["kids", "shoes"],
      },
      {
        name: "Minimal Gold Watch",
        categorySlug: "jewellery-watches",
        price: 3500,
        image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=900&q=80",
        description: "Minimal gold-tone watch with a slim strap for everyday wear.",
        attributes: { strap: "Metal", movement: "Quartz" },
        tags: ["watch", "jewellery"],
      },
    ];

    const existing = await ctx.db.query("products").take(500);
    const names = new Set(existing.map((product) => product.name));
    let inserted = 0;

    for (const item of items) {
      if (names.has(item.name)) continue;
      const category = await ctx.db
        .query("categories")
        .withIndex("by_slug", (q) => q.eq("slug", item.categorySlug))
        .unique();
      if (!category) continue;
      const slug = await uniqueSlug(ctx, item.name);
      await ctx.db.insert("products", {
        name: item.name,
        slug,
        description: item.description,
        price: item.price,
        compareAtPrice: item.compareAtPrice,
        categoryId: category._id,
        images: [item.image],
        attributes: item.attributes,
        inventory: 12,
        lowStockThreshold: 3,
        rating: 0,
        reviewCount: 0,
        isActive: true,
        tags: item.tags,
        condition: "new",
        createdAt: Date.now(),
      });
      inserted += 1;
    }

    return { inserted };
  },
});

/**
 * Demo clothing used by the interactive rack. Photos are real flat-lay product
 * shots; the white shots are tinted by scripts/tint-rack-photos.ps1.
 */
const RACK_DEMO_TYPES = [
  {
    type: "jacket",
    label: "Varsity Jacket",
    categorySlug: "jackets",
    price: 6500,
    sizes: ["S", "M", "L", "XL", "XXL"],
    description: (colour: string) =>
      `Heavyweight varsity jacket in ${colour}, with contrast sleeves, ribbed trims and a snap front.`,
    colors: [
      { name: "Black / Grey", slug: "black-grey", hex: "#1b1b1b", legacy: "Black" },
      { name: "Black / Red", slug: "black-red", hex: "#1b1b1b", legacy: "Burgundy" },
      { name: "Navy / Grey", slug: "navy-grey", hex: "#223149", legacy: "Indigo" },
      { name: "Burgundy / Grey", slug: "burgundy-grey", hex: "#6e2639", legacy: "Sand" },
      { name: "Black / Yellow", slug: "black-yellow", hex: "#1b1b1b", legacy: "Olive" },
    ],
  },
  {
    type: "shirt",
    label: "Long Sleeve Shirt",
    categorySlug: "shirts",
    price: 2500,
    sizes: ["S", "M", "L", "XL", "XXL"],
    description: (colour: string) =>
      `Soft cotton long-sleeve shirt in ${colour}, with a clean crew neck and a relaxed everyday fit.`,
    colors: [
      { name: "White", slug: "white", hex: "#f2f0ea", legacy: "White" },
      { name: "Sky Blue", slug: "sky-blue", hex: "#8fb3d9", legacy: "Sky Blue" },
      { name: "Navy", slug: "navy", hex: "#2b3b55", legacy: "Navy" },
      { name: "Sage", slug: "sage", hex: "#93a68c", legacy: "Sage" },
      { name: "Stone", slug: "stone", hex: "#bfb7aa", legacy: "Stone" },
    ],
  },
  {
    type: "t-shirt",
    label: "Heavyweight T-Shirt",
    categorySlug: "t-shirts",
    price: 1800,
    sizes: ["S", "M", "L", "XL", "XXL"],
    description: (colour: string) =>
      `Oversized heavyweight cotton T-shirt in ${colour}, with dropped shoulders and a boxy fit.`,
    colors: [
      { name: "Black", slug: "black", hex: "#232323", legacy: "Black" },
      { name: "White", slug: "white", hex: "#f2f0ea", legacy: "White" },
      { name: "Sand", slug: "sand", hex: "#d6c3a5", legacy: "Sand" },
      { name: "Olive", slug: "olive", hex: "#6d7a52", legacy: "Olive" },
      { name: "Navy", slug: "navy", hex: "#2b3b55", legacy: "Navy" },
    ],
  },
  {
    type: "pants",
    label: "Wide-Leg Trousers",
    categorySlug: "pants",
    price: 3200,
    sizes: ["S", "M", "L", "XL", "XXL"],
    description: (colour: string) =>
      `Relaxed wide-leg trousers in ${colour}, with a soft elastic waist and a flowing drape.`,
    colors: [
      { name: "Black", slug: "black", hex: "#232323", legacy: "Black" },
      { name: "Navy", slug: "navy", hex: "#2b3b55", legacy: "Navy" },
      { name: "Khaki", slug: "khaki", hex: "#b7a27a", legacy: "Khaki" },
      { name: "Grey", slug: "grey", hex: "#7d7d7d", legacy: "Grey" },
      { name: "Brown", slug: "brown", hex: "#6b4a36", legacy: "Brown" },
    ],
  },
  {
    type: "dress",
    label: "Skater Dress",
    categorySlug: "dresses",
    price: 3800,
    sizes: ["S", "M", "L", "XL"],
    description: (colour: string) =>
      `Sleeveless cotton skater dress in ${colour}, fitted through the bodice with a full pleated skirt.`,
    colors: [
      { name: "Black", slug: "black", hex: "#232323", legacy: "Black" },
      { name: "Terracotta", slug: "terracotta", hex: "#b46a4f", legacy: "Terracotta" },
      { name: "Sage", slug: "sage", hex: "#93a68c", legacy: "Sage" },
      { name: "Navy", slug: "navy", hex: "#2b3b55", legacy: "Navy" },
      { name: "Cream", slug: "cream", hex: "#e9dfcd", legacy: "Cream" },
    ],
  },
  {
    type: "hoodie",
    label: "Lightweight Hoodie",
    categorySlug: "hoodies",
    price: 3500,
    sizes: ["S", "M", "L", "XL", "XXL"],
    description: (colour: string) =>
      `Lightweight pullover hoodie in ${colour}, with a relaxed fit, long sleeves and a soft brushed interior.`,
    colors: [
      { name: "Black", slug: "black", hex: "#232323", legacy: "Black" },
      { name: "Grey", slug: "grey", hex: "#8a8a8a", legacy: "Grey" },
      { name: "Navy", slug: "navy", hex: "#2b3b55", legacy: "Navy" },
      { name: "Olive", slug: "olive", hex: "#6d7a52", legacy: "Olive" },
      { name: "Cream", slug: "cream", hex: "#e9dfcd", legacy: "Cream" },
    ],
  },
];

/**
 * Seeds five colour variants for each garment type shown in the clothing rail.
 * Run with: npx convex run products:seedClothingRail
 */
export const seedClothingRail = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("products").take(500);
    const names = new Set(existing.map((product) => product.name));
    let inserted = 0;
    let offset = 0;

    for (const garment of RACK_DEMO_TYPES) {
      const category = await ctx.db
        .query("categories")
        .withIndex("by_slug", (q) => q.eq("slug", garment.categorySlug))
        .unique();
      if (!category) continue;

      for (const color of garment.colors) {
        const name = `${garment.label} - ${color.name}`;
        if (names.has(name)) continue;
        const slug = await uniqueSlug(ctx, name);
        await ctx.db.insert("products", {
          name,
          slug,
          description: garment.description(color.name),
          price: garment.price,
          categoryId: category._id,
          images: [`/rail/${garment.type}-${color.slug}.png`],
          attributes: {
            color: color.name,
            colorHex: color.hex,
            sizes: garment.sizes,
          },
          inventory: 10,
          lowStockThreshold: 2,
          rating: 0,
          reviewCount: 0,
          isActive: true,
          tags: [garment.type, color.slug],
          garmentType: garment.type,
          brand: "SmartNest",
          condition: "new",
          createdAt: Date.now() - offset * 1000,
        });
        offset += 1;
        inserted += 1;
      }
    }

    return { inserted };
  },
});

/**
 * Updates the already-seeded demo garments to the real product photography and
 * the matching names / descriptions. Safe to run more than once.
 * Run with: npx convex run products:syncRackPhotos
 */
export const syncRackPhotos = internalMutation({
  args: {},
  handler: async (ctx) => {
    const products = await ctx.db.query("products").take(500);
    const missing: string[] = [];
    let updated = 0;

    for (const garment of RACK_DEMO_TYPES) {
      for (const color of garment.colors) {
        const name = `${garment.label} - ${color.name}`;
        const existing = products.find(
          (product) =>
            product.garmentType === garment.type &&
            (product.attributes?.color === color.legacy ||
              product.name === name),
        );
        if (!existing) {
          missing.push(`${garment.type}:${color.legacy}`);
          continue;
        }

        const slug =
          existing.name === name && existing.slug
            ? existing.slug
            : await uniqueSlug(ctx, name, existing._id);

        await ctx.db.patch(existing._id, {
          name,
          slug,
          description: garment.description(color.name),
          price: garment.price,
          images: [`/rail/${garment.type}-${color.slug}.png`],
          attributes: {
            ...(existing.attributes ?? {}),
            color: color.name,
            colorHex: color.hex,
            sizes: garment.sizes,
          },
          tags: [garment.type, color.slug],
          garmentType: garment.type,
          brand: "SmartNest",
          condition: "new",
          updatedAt: Date.now(),
        });
        updated += 1;
      }
    }

    return { updated, missing };
  },
});

/** One-off backfill for products created before slugs existed. */
export const backfillSlugs = internalMutation({
  args: {},
  handler: async (ctx) => {
    const products = await ctx.db.query("products").take(500);
    let updated = 0;
    for (const product of products) {
      if (product.slug) continue;
      const slug = await uniqueSlug(ctx, product.name, product._id);
      await ctx.db.patch(product._id, { slug, updatedAt: Date.now() });
      updated += 1;
    }
    return { scanned: products.length, updated };
  },
});

/** Re-generates every slug from the current name (used after slug rule tweaks). */
export const regenerateSlugs = internalMutation({
  args: {},
  handler: async (ctx) => {
    const products = await ctx.db.query("products").take(500);
    const used = new Set<string>();
    let updated = 0;

    for (const product of products) {
      const base = slugify(product.name);
      let candidate = base;
      let suffix = 2;
      while (used.has(candidate)) {
        candidate = `${base}-${suffix}`;
        suffix += 1;
      }
      used.add(candidate);

      if (product.slug !== candidate) {
        await ctx.db.patch(product._id, {
          slug: candidate,
          updatedAt: Date.now(),
        });
        updated += 1;
      }
    }

    return { scanned: products.length, updated };
  },
});

const importItemValidator = v.object({
  name: v.string(),
  description: v.string(),
  price: v.number(),
  categorySlug: v.string(),
  images: v.array(v.string()),
  inventory: v.number(),
  brand: v.optional(v.string()),
  condition: v.optional(
    v.union(v.literal("new"), v.literal("refurbished"), v.literal("used")),
  ),
  compareAtPrice: v.optional(v.number()),
  lowStockThreshold: v.optional(v.number()),
  attributes: v.optional(v.record(v.string(), v.any())),
  tags: v.optional(v.array(v.string())),
  metaTitle: v.optional(v.string()),
  metaDescription: v.optional(v.string()),
  isActive: v.optional(v.boolean()),
});

/**
 * Bulk import for real inventory. Run from the repo:
 *   npm run import:products data/products.json
 * Each item references a category by slug. Slugs are generated automatically.
 */
export const bulkImport = internalMutation({
  args: { products: v.array(importItemValidator) },
  handler: async (ctx, args) => {
    if (args.products.length === 0) {
      throw new ConvexError("No products supplied.");
    }
    if (args.products.length > 200) {
      throw new ConvexError("Import at most 200 products per run.");
    }

    const categoryCache = new Map<string, Id<"categories">>();
    let inserted = 0;

    for (const item of args.products) {
      assertPrice(item.price);
      assertInventory(item.inventory);
      assertImages(item.images);
      if (item.name.trim().length === 0) {
        throw new ConvexError("Every product needs a name.");
      }
      if (item.description.length > 5000) {
        throw new ConvexError(`Description too long for ${item.name}.`);
      }
      if (item.compareAtPrice !== undefined) {
        assertPrice(item.compareAtPrice);
      }
      assertSeoText(item.metaTitle, 120);
      assertSeoText(item.metaDescription, 320);
      assertSeoText(item.brand, 80);

      let categoryId = categoryCache.get(item.categorySlug);
      if (!categoryId) {
        const category = await ctx.db
          .query("categories")
          .withIndex("by_slug", (q) => q.eq("slug", item.categorySlug))
          .unique();
        if (category === null) {
          throw new ConvexError(
            `Category "${item.categorySlug}" does not exist.`,
          );
        }
        categoryId = category._id;
        categoryCache.set(item.categorySlug, categoryId);
      }

      const slug = await uniqueSlug(ctx, item.name);
      await ctx.db.insert("products", {
        name: item.name.trim(),
        slug,
        description: item.description,
        price: item.price,
        compareAtPrice: item.compareAtPrice,
        categoryId,
        images: item.images,
        attributes: item.attributes,
        inventory: item.inventory,
        lowStockThreshold: item.lowStockThreshold,
        rating: 0,
        reviewCount: 0,
        isActive: item.isActive ?? true,
        tags: item.tags,
        metaTitle: item.metaTitle,
        metaDescription: item.metaDescription,
        brand: item.brand,
        condition: item.condition ?? "new",
        createdAt: Date.now(),
      });
      inserted += 1;
    }

    return { inserted };
  },
});

/** Seed sample products. Run from the CLI: npx convex run products:seed */
export const seed = internalMutation({
  args: {},
  handler: async (ctx) => {
    const getCat = async (slug: string) => {
      return await ctx.db
        .query("categories")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();
    };

    const kitchen = await getCat("kitchen");
    const bathroom = await getCat("bathroom");
    const mens = await getCat("mens-clothing");
    const womens = await getCat("womens-clothing");
    const kids = await getCat("kids-clothing");
    const electronics = await getCat("electronics");

    if (!kitchen || !bathroom || !mens || !womens || !kids || !electronics) {
      throw new Error("Categories must be seeded before products");
    }

    const existing = await ctx.db.query("products").take(1);
    if (existing.length > 0) {
      return { inserted: 0, message: "Products already seeded" };
    }

    const products = [
      {
        name: "Non-Stick Cookware Set",
        description: "Complete 5-piece set with wooden handles",
        price: 45000,
        categoryId: kitchen._id,
        images: ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
        attributes: { material: "Aluminum", pieces: 5, coating: "Teflon" },
        inventory: 12,
        lowStockThreshold: 3,
        rating: 4.5,
        reviewCount: 23,
        isActive: true,
        tags: ["cookware"],
        createdAt: Date.now(),
      },
      {
        name: "Stainless Steel Knife Set",
        description: "Professional 8-piece knife block",
        price: 28000,
        categoryId: kitchen._id,
        images: ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
        attributes: { material: "Stainless Steel", pieces: 8, handle: "Wood" },
        inventory: 8,
        lowStockThreshold: 2,
        rating: 4.8,
        reviewCount: 45,
        isActive: true,
        tags: ["knives"],
        createdAt: Date.now(),
      },
      {
        name: "Luxury Towel Set",
        description: "Egyptian cotton 6-piece towel set",
        price: 35000,
        categoryId: bathroom._id,
        images: ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
        attributes: { material: "Egyptian Cotton", pieces: 6, weight: "600 GSM" },
        inventory: 20,
        lowStockThreshold: 5,
        rating: 4.6,
        reviewCount: 18,
        isActive: true,
        tags: ["towels"],
        createdAt: Date.now(),
      },
      {
        name: "Men's Classic Oxford Shirt",
        description: "Slim fit 100% cotton shirt",
        price: 25000,
        categoryId: mens._id,
        images: ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
        attributes: { sizes: ["S", "M", "L", "XL"], material: "100% Cotton", fit: "Slim" },
        inventory: 30,
        lowStockThreshold: 5,
        rating: 4.3,
        reviewCount: 67,
        isActive: true,
        tags: ["shirt"],
        createdAt: Date.now(),
      },
      {
        name: "Women's Ankara Dress",
        description: "African print midi dress",
        price: 38000,
        categoryId: womens._id,
        images: ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
        attributes: { sizes: ["S", "M", "L", "XL", "XXL"], material: "Cotton Wax Print", length: "Midi" },
        inventory: 15,
        lowStockThreshold: 3,
        rating: 4.9,
        reviewCount: 112,
        isActive: true,
        tags: ["dress", "ankara"],
        createdAt: Date.now(),
      },
      {
        name: "Kids' School Uniform Set",
        description: "Shirt, shorts & socks set",
        price: 18000,
        categoryId: kids._id,
        images: ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
        attributes: { sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"], material: "Poly-Cotton", pieces: 3 },
        inventory: 50,
        lowStockThreshold: 10,
        rating: 4.4,
        reviewCount: 34,
        isActive: true,
        tags: ["school"],
        createdAt: Date.now(),
      },
      {
        name: "Smart Blender 500W",
        description: "High-speed blender with 1.5L jar",
        price: 75000,
        categoryId: electronics._id,
        images: ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
        attributes: { power: "500W", capacity: "1.5L", voltage: "220-240V", material: "Plastic & Steel" },
        inventory: 7,
        lowStockThreshold: 2,
        rating: 4.2,
        reviewCount: 29,
        isActive: true,
        tags: ["blender"],
        createdAt: Date.now(),
      },
      {
        name: "Wireless Earbuds Pro",
        description: "Bluetooth 5.3 noise cancelling",
        price: 65000,
        categoryId: electronics._id,
        images: ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
        attributes: { connectivity: "Bluetooth 5.3", batteryLife: "30h", voltage: "5V", waterResistance: "IPX4" },
        inventory: 25,
        lowStockThreshold: 5,
        rating: 4.7,
        reviewCount: 156,
        isActive: true,
        tags: ["audio"],
        createdAt: Date.now(),
      },
    ];

    for (const product of products) {
      await ctx.db.insert("products", product);
    }
    return { inserted: products.length, message: "Products seeded" };
  },
});
