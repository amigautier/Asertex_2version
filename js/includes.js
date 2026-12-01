(() => {
  async function injectInclude(el) {
    const src = el.getAttribute("data-include");
    if (!src) return;

    try {
      const response = await fetch(src, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`No se pudo cargar ${src} (${response.status})`);
      }

      const html = await response.text();
      const template = document.createElement("template");
      template.innerHTML = html.trim();
      el.replaceWith(template.content);

      document.dispatchEvent(
        new CustomEvent("include:loaded", { detail: { src } })
      );
    } catch (error) {
      console.error("[include.js]", error);
    }
  }

  async function runIncludes() {
    const targets = Array.from(document.querySelectorAll("[data-include]"));
    await Promise.all(targets.map(injectInclude));
    document.dispatchEvent(new CustomEvent("includes:ready"));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runIncludes);
  } else {
    runIncludes();
  }
})();