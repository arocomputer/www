/** Share one optimized painting URL between the home canvas and navigation preparation. */
import { getImage } from "astro:assets";
import artwork from "@/sites/aro/assets/artwork/painted-repeat.webp";

export const homePainting = await getImage({
  src: artwork,
  format: "webp",
  quality: 85,
});
