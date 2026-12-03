/**
 * Decides which hover effect a product gets.
 *
 * - shoes: one full 360° turn with a colour cycle
 * - laptops: a gentle 3D sway
 *
 * Tags are used so new stock gets the right effect without a category join.
 */
export function getProductHoverEffect(product) {
  const tags = (product?.tags || []).map((tag) =>
    String(tag).toLowerCase().trim(),
  );

  if (
    tags.some((tag) =>
      ['shoe', 'shoes', 'sneaker', 'sneakers', 'footwear'].includes(tag),
    )
  ) {
    return 'spin';
  }

  if (tags.some((tag) => tag.includes('laptop'))) {
    return 'tilt';
  }

  return null;
}

export function shouldRotateProduct(product) {
  return getProductHoverEffect(product) !== null;
}
