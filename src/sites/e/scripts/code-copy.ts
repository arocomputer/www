/**
 * Copy buttons in rendered code blocks: the clipboard gets the block's exact
 * text, and the status stays three seconds without changing the block's height.
 */
const COPY =
  '<rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"></path>';
const COPIED = '<path d="m5 12 4 4L19 6"></path>';
const resets = new WeakMap<Element, ReturnType<typeof setTimeout>>();

function show(block: Element, status: string) {
  const button = block.querySelector<HTMLButtonElement>(".e-copy");
  const label = button?.getAttribute("aria-label") ?? "";
  const copied = status === "Copied";
  if (button) {
    button.title = status || label;
    button.dataset.copied = String(copied);
    const icon = button.querySelector("svg");
    if (icon) icon.innerHTML = copied ? COPIED : COPY;
  }
  const live = block.querySelector(":scope > .e-visually-hidden");
  if (live) live.textContent = status;
}

document.addEventListener("click", async (event) => {
  const button =
    event.target instanceof Element
      ? event.target.closest(".e-doc-code .e-copy")
      : null;
  const block = button?.closest(".e-doc-code");
  const code = block?.querySelector(".e-doc-code-text");
  if (!block || !code) return;
  clearTimeout(resets.get(block));
  try {
    await navigator.clipboard.writeText(code.textContent ?? "");
    show(block, "Copied");
    resets.set(
      block,
      setTimeout(() => show(block, ""), 3000),
    );
  } catch {
    show(block, "Select the code to copy it");
  }
});
