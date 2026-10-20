/** Select the visible product nearest the viewport center, including an off-center sole product. */
export function visibleProductIndex(
  products: { left: number; right: number }[],
  viewport: { left: number; right: number },
): number {
  let selected = -1;
  let distance = Infinity;
  const center = (viewport.left + viewport.right) / 2;
  products.forEach((bounds, index) => {
    if (bounds.right <= viewport.left || bounds.left >= viewport.right) return;
    const candidate = Math.abs((bounds.left + bounds.right) / 2 - center);
    if (candidate < distance) {
      selected = index;
      distance = candidate;
    }
  });
  return selected;
}
