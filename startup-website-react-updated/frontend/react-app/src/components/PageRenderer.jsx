import { useEffect } from "react";
import { useInternalLinkNav } from "../hooks/useInternalLinkNav";
import { usePageScript } from "../hooks/usePageScript";

/**
 * Shared shell every converted page renders through: mounts the page's
 * markup, scopes it under `page-<slug>` (matching the scoped CSS file that
 * page imports), wires up internal-link navigation, runs the page's script,
 * and sets the document title.
 */
export default function PageRenderer({ slug, html, title }) {
  const containerRef = useInternalLinkNav();
  usePageScript(slug);

  useEffect(() => {
    if (title) document.title = title;
  }, [title]);

  return (
    <div
      className={`page-${slug}`}
      ref={containerRef}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
