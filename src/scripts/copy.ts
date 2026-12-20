// Copy buttons for code blocks (src/components/CodeBlock.astro). Shown only where the
// Clipboard API exists; without it, or without JavaScript, the code stays selectable.
if (navigator.clipboard?.writeText) {
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-copy]")) {
    const block = button.closest("[data-code-block]")!;
    const code = block.querySelector("code")!;
    const status = block.querySelector<HTMLElement>("[data-copy-status]")!;
    let timer = 0;
    button.hidden = false;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent ?? "");
        button.textContent = "Copied";
        status.textContent = "Copied to the clipboard.";
      } catch {
        button.textContent = "Not copied";
        status.textContent = "Could not copy; select the text instead.";
      }
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        button.textContent = "Copy";
        status.textContent = "";
      }, 1600);
    });
  }
}
