/** One responsive source contract for gallery rendering and return-navigation preparation. */
import { getImage } from "astro:assets";
import { products } from "./products";
import eName from "@/sites/aro/assets/e-name.svg";

export const galleryImageOptions = {
  widths: [340, 680, 900, 1020],
  // Match software.css, whose short-height :has() rule wins over the mobile width rule.
  sizes:
    "(max-height: 450px) and (min-width: 520px) 140px, (max-height: 700px) 24vh, (max-width: 600px) min(300px, 38vh, calc(100vw - 48px)), min(340px, 42vh)",
  format: "webp" as const,
  quality: 85,
};

export const galleryImages = [
  ...(await Promise.all(
    products.map(async (product) => {
      const image = await getImage({
        src: product.catalogArtwork,
        ...galleryImageOptions,
      });
      return {
        src: image.src,
        srcset: image.srcSet.attribute,
        sizes: galleryImageOptions.sizes,
      };
    }),
  )),
  { src: eName.src },
];
