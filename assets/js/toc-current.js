(() => {
  const desktopToc = document.querySelector("#TableOfContents");
  if (!desktopToc) return;

  const links = document.querySelectorAll(
    '#TableOfContents a[href^="#"], #TableOfContentsMobile a[href^="#"]'
  );

  // Mirror Blowfish's active heading in the mobile index and expose it to screen readers.
  const syncCurrentSection = () => {
    const activeHash = desktopToc.querySelector("a.active")?.hash;
    for (const link of links) {
      if (link.hash === activeHash) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  };

  new MutationObserver(syncCurrentSection).observe(desktopToc, {
    subtree: true,
    attributes: true,
    attributeFilter: ["class"],
  });
  syncCurrentSection();
})();
