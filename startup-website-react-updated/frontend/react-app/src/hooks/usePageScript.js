import { useEffect } from "react";

/**
 * Loads the shared site shell (public/scripts/site-shell.js: top-bar offset,
 * hamburger, mobile menu, search) for pages that use the shared navbar, then
 * this page's own behavior file, after the markup has mounted. Both are removed
 * on unmount so the next page starts clean.
 *
 * Attached on the next tick: React StrictMode mounts, unmounts and re-mounts
 * effects in development, and attaching immediately executed the scripts twice
 * (duplicate listeners made the hamburger open and straight back closed).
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
      // the shell offsets <body> for the fixed top bar; undo it for the next page
      document.body.style.paddingTop = "";
      document.body.style.overflow = "";
      delete document.body.dataset.origPad;
    };
  }, [slug, siteNav]);
}
