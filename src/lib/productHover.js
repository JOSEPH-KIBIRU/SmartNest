/**
 * Shoes and laptops get the 3D hover turn on product cards. The check is based
 * on product tags so it keeps working for new stock without a category join.
 */
export function shouldRotateProduct(product) {
  const tags = (product?.tags || []).map((tag) =>
    String(tag).toLowerCase().trim(),
  );

  return tags.some(
    (tag) =>
      ['shoe', 'shoes', 'sneaker', 'sneakers', 'footwear'].includes(tag) ||
      tag.includes('laptop'),
  );
}
