import { useEffect } from "react";

/**
 * Loads this page's original vanilla-JS behavior file (menu toggles, tabs,
 * form handling, etc. - copied over from the original site) after the
 * page's markup has mounted, and removes it again on unmount so the next
 * page starts with a clean slate.
 */
export function usePageScript(slug) {
  useEffect(() => {
    if (!slug) return;
    const script = document.createElement("script");
    script.src = `${import.meta.env.BASE_URL}scripts/pages/${slug}.js`;
    script.async = false;
    document.body.appendChild(script);
    return () => {
      script.remove();
    };
  }, [slug]);
}
