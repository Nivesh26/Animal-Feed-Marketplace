const productImages = import.meta.glob("../ProductImage/*.{jpg,jpeg,png,webp}", {
  eager: true,
  import: "default",
}) as Record<string, string>;

/**
 * Resolves a Product.json image path (e.g. "/src/ProductImage/product-1.jpg")
 * to its bundled asset URL so images load reliably in both dev and production builds.
 */
export function resolveProductImage(imagePath: string): string {
  if (
    !imagePath ||
    imagePath.startsWith("data:") ||
    imagePath.startsWith("blob:") ||
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://")
  ) {
    return imagePath;
  }

  const filename = imagePath.split("/").pop();
  if (!filename) return imagePath;

  const matchedKey = Object.keys(productImages).find((key) =>
    key.endsWith(`/${filename}`)
  );

  return matchedKey ? productImages[matchedKey] : imagePath;
}
