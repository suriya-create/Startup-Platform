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
<<<<<<< HEAD
      // the shell offsets <body> for the fixed top bar; undo it for the next page
      document.body.style.paddingTop = "";
      document.body.style.overflow = "";
      delete document.body.dataset.origPad;
=======
      // page scripts register teardown functions here (stop animation loops, remove window/document
      // listeners) because removing the <script> tag does not undo what the script already did
      (window.__pageCleanups || []).splice(0).forEach((fn) => {
        try { fn(); } catch (e) { /* a failed cleanup must not block navigation */ }
      });
      document.body.style.overflow = "";
      // The body offset for the fixed top bar is owned by PageRenderer's layout effect. This cleanup runs
      // AFTER the next page has mounted, so resetting it unconditionally made the new page jump up and
      // back down on every navigation. Only reset when no page with the shared top bar is showing
      // (e.g. NotFound / OAuth callback).
      if (!document.querySelector(".navbar-top")) {
        document.body.style.paddingTop = "";
        delete document.body.dataset.origPad;
      }
>>>>>>> b0e90b0 (Update startup platform UI and responsive pages)
    };
  }, [slug, siteNav]);
}
