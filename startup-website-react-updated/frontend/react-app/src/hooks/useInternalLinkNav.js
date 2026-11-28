import { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Makes every <a> link inside the attached container use React Router's
 * client-side navigation instead of a full page reload, as long as the
 * link points inside this app. External links, mailto:, tel:, and "#"
 * placeholder links are left alone.
 */
export function useInternalLinkNav() {
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    function onClick(e) {
      const anchor = e.target.closest("a");
      if (!anchor || !node.contains(anchor)) return;

      const href = anchor.getAttribute("href");
      if (!href || href === "#" || href.startsWith("#")) return;
      if (/^https?:\/\//i.test(href)) return;
      if (href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("//")) return;

      e.preventDefault();
      navigate(href);
    }

    node.addEventListener("click", onClick);
    return () => node.removeEventListener("click", onClick);
  }, [navigate]);

  return ref;
}
