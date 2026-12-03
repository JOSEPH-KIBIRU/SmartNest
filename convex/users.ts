import { internalMutation, mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { getCurrentUser, requireUser } from "./lib/auth";

const MAX_NAME = 120;
const MAX_PHONE = 32;
const MAX_ADDRESS = 300;
const MAX_CITY = 80;
const MAX_POSTAL = 20;

function clean(value: string, max: number): string | undefined {
  const trimmed = value.trim();
  if (trimmed.length === 0) return undefined;
  if (trimmed.length > max) {
    throw new ConvexError("One of the fields is too long.");
  }
  return trimmed;
}

/**
 * Called by Convex Auth when a new identity signs up. Convex Auth stores the
 * verified email address and the password hash in its own components, so the
 * app row only needs the profile fields we own.
 */
export const createUser = internalMutation({
  args: {
    method: v.object({
      name: v.literal("emailPassword"),
      profile: v.object({}),
    }),
  },
  returns: v.id("users"),
  handler: async (ctx) => {
    return await ctx.db.insert("users", {
      role: "customer",
      createdAt: Date.now(),
    });
  },
});

/** The signed-in user's profile, or null when signed out. */
export const me = query({
  args: {},
  handler: async (ctx) => {
    return await getCurrentUser(ctx);
  },
});

/** Update the signed-in user's shipping profile. Identity comes from the session. */
export const updateProfile = mutation({
  args: {
    name: v.optional(v.string()),
    phone: v.optional(v.string()),
    address: v.optional(v.string()),
    city: v.optional(v.string()),
    region: v.optional(v.string()),
    postalCode: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    const patch: {
      updatedAt: number;
      name?: string;
      phone?: string;
      address?: string;
      city?: string;
      region?: string;
      postalCode?: string;
    } = { updatedAt: Date.now() };

    if (args.name !== undefined) patch.name = clean(args.name, MAX_NAME);
    if (args.phone !== undefined) patch.phone = clean(args.phone, MAX_PHONE);
    if (args.address !== undefined) patch.address = clean(args.address, MAX_ADDRESS);
    if (args.city !== undefined) patch.city = clean(args.city, MAX_CITY);
    if (args.region !== undefined) patch.region = clean(args.region, MAX_CITY);
    if (args.postalCode !== undefined) patch.postalCode = clean(args.postalCode, MAX_POSTAL);

    await ctx.db.patch(user._id, patch);
    return user._id;
  },
});

/**
 * One-time administrator bootstrap, run with:
 *   npx convex run users:bootstrapAdmin '{"userId": "..."}'
 * The caller must already know the Convex user id, so this cannot be used to
 * promote an arbitrary account from the internet.
 */
export const bootstrapAdmin = internalMutation({
  args: { userId: v.id("users") },
  returns: v.id("users"),
  handler: async (ctx, { userId }) => {
    const user = await ctx.db.get(userId);
    if (user === null) throw new ConvexError("User not found.");
    await ctx.db.patch(userId, { role: "admin", updatedAt: Date.now() });
    return userId;
  },
});

/**
 * Promotes the oldest user when the deployment has no admin yet. Intended for
 * the very first setup run: sign up, then call this once from the CLI.
 */
export const bootstrapFirstAdmin = internalMutation({
  args: {},
  returns: v.union(v.id("users"), v.null()),
  handler: async (ctx) => {
    const existingAdmin = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "admin"))
      .take(1);
    if (existingAdmin.length > 0) return null;

    const firstUsers = await ctx.db.query("users").order("asc").take(1);
    if (firstUsers.length === 0) return null;

    const first = firstUsers[0];
    await ctx.db.patch(first._id, { role: "admin", updatedAt: Date.now() });
    return first._id;
  },
});
