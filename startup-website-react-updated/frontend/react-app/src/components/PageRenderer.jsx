import { useEffect } from "react";
import { useInternalLinkNav } from "../hooks/useInternalLinkNav";
import { usePageScript } from "../hooks/usePageScript";
import "../styles/site-navbar.css";
import "../styles/site-footer.css";
import "../styles/footer-responsive.css";
import "../styles/app-header-responsive.css";
import "../styles/site-flow.css";

/**
 * Shared shell every converted page renders through: mounts the page's
 * markup, scopes it under `page-<slug>` (matching the scoped CSS file that
 * page imports), wires up internal-link navigation, runs the page's script,
 * and sets the document title.
 *
 * `siteNav` opts the page into the shared navbar stylesheet
 * (styles/site-navbar.css), whose rules are scoped to the `site-nav` class.
 */
export default function PageRenderer({ slug, html, title, siteNav = false }) {
  const containerRef = useInternalLinkNav();
  usePageScript(slug, siteNav);

  useEffect(() => {
    if (title) document.title = title;
  }, [title]);

  // The page markup was authored assuming the site is served from domain root
  // (src="/images/..."). Under a subpath deployment (e.g. GitHub Pages project
  // sites at /repo-name/) those would 404, so rewrite them to the real base URL.
  const base = import.meta.env.BASE_URL;
  const resolvedHtml = base === "/" ? html : html.replaceAll('src="/images/', `src="${base}images/`);

  return (
    <div
      className={`page-${slug}${siteNav ? " site-nav" : ""}${siteNav && html.includes("flow-exit") ? " site-flow" : ""}`}
      ref={containerRef}
      dangerouslySetInnerHTML={{ __html: resolvedHtml }}
    />
  );
}
