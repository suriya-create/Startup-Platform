import { useEffect } from "react";

/**
 * Loads this page's original vanilla-JS behavior file (menu toggles, tabs,
 * form handling, etc. - copied over from the original site) after the
 * page's markup has mounted, and removes it again on unmount so the next
 * page starts with a clean slate.
 *
 * The script is attached on the next tick rather than synchronously. In
 * development React StrictMode mounts, unmounts and re-mounts every effect;
 * attaching immediately made the script execute twice, registering duplicate
 * click listeners (e.g. the hamburger toggled open and straight back closed).
 * Deferring lets the cleanup cancel the first, discarded mount.
 */
export function usePageScript(slug) {
  useEffect(() => {
    if (!slug) return;
    let script;
    const timer = setTimeout(() => {
      script = document.createElement("script");
      script.src = `${import.meta.env.BASE_URL}scripts/pages/${slug}.js`;
      script.async = false;
      document.body.appendChild(script);
    }, 0);
    return () => {
      clearTimeout(timer);
      if (script) script.remove();
    };
  }, [slug]);
}
