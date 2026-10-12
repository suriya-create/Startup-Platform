import { useEffect } from "react";

/**
 * Loads the shared site shell and the current page's behavior script.
 * Removes scripts and runs cleanup functions when the page unmounts.
 */
export function usePageScript(slug, siteNav = false) {
  useEffect(() => {
    if (!slug) return;

    const added = [];

    const timer = setTimeout(() => {
      const add = (file) => {
        const el = document.createElement("script");
        el.src = `${import.meta.env.BASE_URL}scripts/${file}`;
        el.async = false;
        document.body.appendChild(el);
        added.push(el);
      };

      if (siteNav) add("site-shell.js");
      add(`pages/${slug}.js`);
    }, 0);

    return () => {
      clearTimeout(timer);
      added.forEach((el) => el.remove());

      // Run cleanup functions registered by page scripts.
      (window.__pageCleanups || []).splice(0).forEach((fn) => {
        try {
          fn();
        } catch (e) {
          // A failed cleanup must not block navigation.
        }
      });

      // Clear styles left by the previous page.
      document.body.style.overflow = "";

      // Preserve the shared top-bar layout when another page uses it.
      if (!document.querySelector(".navbar-top")) {
        document.body.style.paddingTop = "";
        delete document.body.dataset.origPad;
      }
    };
  }, [slug, siteNav]);
}
