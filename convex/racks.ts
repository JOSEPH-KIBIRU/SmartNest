import { query } from "./_generated/server";

/**
 * Categories that appear on the interactive clothing rack. Labels come from
 * the database; this list only decides which categories are offered and in
 * which order. Adding clothing to one of these categories (or setting the
 * product's garmentType) automatically puts it on the rack.
 */
export const RACK_TABS = [
  { slug: "shirts", garmentType: "shirt" },
  { slug: "t-shirts", garmentType: "t-shirt" },
  { slug: "pants", garmentType: "pants" },
  { slug: "jeans", garmentType: "jeans" },
  { slug: "jackets", garmentType: "jacket" },
  { slug: "hoodies", garmentType: "hoodie" },
  { slug: "dresses", garmentType: "dress" },
];

const PER_RACK_LIMIT = 40;

/**
 * Products grouped into the racks shown on /rack. Everything is read from the
 * live catalogue, so shops and admin changes appear without a redeploy.
 */
export const getRack = query({
  args: {},
  handler: async (ctx) => {
    const categories = await ctx.db.query("categories").take(300);
    const categoryBySlug = new Map(
      categories.map((category) => [category.slug, category]),
    );

    const activeProducts = await ctx.db
      .query("products")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .order("desc")
      .take(500);

    const groups = RACK_TABS.flatMap((tab) => {
      const category = categoryBySlug.get(tab.slug);
      if (!category) return [];

      const products = activeProducts
        .filter((product) =>
          product.garmentType
            ? product.garmentType === tab.garmentType
            : product.categoryId === category._id,
        )
        .sort((a, b) => {
          const colourA = String(a.attributes?.color ?? "");
          const colourB = String(b.attributes?.color ?? "");
          const byName = a.name.localeCompare(b.name);
          return byName !== 0 ? byName : colourA.localeCompare(colourB);
        })
        .slice(0, PER_RACK_LIMIT);

      return [
        {
          slug: category.slug,
          categoryId: category._id,
          label: category.name,
          garmentType: tab.garmentType,
          description: category.description ?? "",
          products: products.map((product) => ({
            ...product,
            rackType: tab.garmentType,
          })),
        },
      ];
    });

    return {
      groups,
      totalProducts: groups.reduce(
        (total, group) => total + group.products.length,
        0,
      ),
    };
  },
});
