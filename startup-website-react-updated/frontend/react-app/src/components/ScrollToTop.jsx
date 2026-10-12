import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * A new page opens at the top, like a normal page load. Without this a client-side navigation kept the
 * previous page's scroll offset, so clicking a navbar link while scrolled down landed mid-page and the
 * content looked like it jumped. Runs in a layout effect (before paint) and scrolls instantly - no
 * smooth-scroll animation. Back/forward (POP) and #hash links are left alone.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navType = useNavigationType();

  useLayoutEffect(() => {
    if (navType === "POP" || hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash, navType]);

  return null;
}
