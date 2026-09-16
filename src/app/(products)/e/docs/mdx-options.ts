import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";

/**
 * Compile repository-authored MDX without evaluating imports or expressions.
 * GitHub Flavored Markdown brings the tables, task lists, and autolinks the
 * guides are written in, and fenced blocks gain highlight classes at build
 * time, so the pages ship no highlighter and the code theme lives in
 * `docs.css` alone.
 */
export const SAFE_MDX_OPTIONS = {
  blockJS: true,
  blockDangerousJS: true,
  mdxOptions: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeHighlight],
  },
};
