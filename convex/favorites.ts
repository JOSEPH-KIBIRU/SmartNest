import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { requireUser } from "./lib/auth";

const MAX_FAVORITES = 200;

/** All favorites for the signed-in user, with product details. */
export const getFavorites = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const favorites = await ctx.db
      .query("favorites")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(MAX_FAVORITES);

    const withProducts = [];
    for (const favorite of favorites) {
      const product = await ctx.db.get(favorite.productId);
      if (product !== null) {
        withProducts.push({ ...favorite, product });
      }
    }
    return withProducts;
  },
});

export const isFavorited = query({
  args: { productId: v.id("products") },
  handler: async (ctx, { productId }) => {
    const user = await requireUser(ctx);
    const favorite = await ctx.db
      .query("favorites")
      .withIndex("by_user_product", (q) =>
        q.eq("userId", user._id).eq("productId", productId),
      )
      .unique();
    return favorite !== null;
  },
});

export const addFavorite = mutation({
  args: { productId: v.id("products") },
  handler: async (ctx, { productId }) => {
    const user = await requireUser(ctx);
    const product = await ctx.db.get(productId);
    if (product === null) throw new ConvexError("Product not found.");

    const existing = await ctx.db
      .query("favorites")
      .withIndex("by_user_product", (q) =>
        q.eq("userId", user._id).eq("productId", productId),
      )
      .unique();
    if (existing !== null) {
      return { success: false, message: "Already in favorites" };
    }

    const count = await ctx.db
      .query("favorites")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .take(MAX_FAVORITES + 1);
    if (count.length > MAX_FAVORITES) {
      throw new ConvexError("Your favorites list is full.");
    }

    await ctx.db.insert("favorites", {
      userId: user._id,
      productId,
      addedAt: Date.now(),
    });
    return { success: true, message: "Added to favorites" };
  },
});

export const removeFavorite = mutation({
  args: { productId: v.id("products") },
  handler: async (ctx, { productId }) => {
    const user = await requireUser(ctx);
    const favorite = await ctx.db
      .query("favorites")
      .withIndex("by_user_product", (q) =>
        q.eq("userId", user._id).eq("productId", productId),
      )
      .unique();
    if (favorite === null) {
      return { success: false, message: "Not in favorites" };
    }
    await ctx.db.delete(favorite._id);
    return { success: true, message: "Removed from favorites" };
  },
});

export const getFavoriteCount = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const favorites = await ctx.db
      .query("favorites")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .take(MAX_FAVORITES + 1);
    return Math.min(favorites.length, MAX_FAVORITES);
  },
});

/** Merge guest favorites (from localStorage) into the signed-in account. */
export const syncFavorites = mutation({
  args: { productIds: v.array(v.id("products")) },
  handler: async (ctx, { productIds }) => {
    const user = await requireUser(ctx);
    const uniqueIds = [...new Set(productIds)].slice(0, MAX_FAVORITES);
    const results = { added: 0, skipped: 0 };

    for (const productId of uniqueIds) {
      const product = await ctx.db.get(productId);
      if (product === null) {
        results.skipped += 1;
        continue;
      }
      const existing = await ctx.db
        .query("favorites")
        .withIndex("by_user_product", (q) =>
          q.eq("userId", user._id).eq("productId", productId),
        )
        .unique();
      if (existing !== null) {
        results.skipped += 1;
        continue;
      }
      await ctx.db.insert("favorites", {
        userId: user._id,
        productId,
        addedAt: Date.now(),
      });
      results.added += 1;
    }

    return results;
  },
});
