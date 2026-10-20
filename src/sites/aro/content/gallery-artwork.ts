/** One responsive source contract for gallery rendering and return-navigation preparation. */
import { getImage } from "astro:assets";
import { products } from "./products";
import eName from "@/sites/aro/assets/e-name.svg";

export const galleryImageOptions = {
  widths: [340, 680, 1020],
  sizes:
    "(max-height: 450px) and (min-width: 520px) 140px, (max-height: 700px) 24vh, (max-width: 600px) min(300px, 38vh), min(340px, 42vh)",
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
