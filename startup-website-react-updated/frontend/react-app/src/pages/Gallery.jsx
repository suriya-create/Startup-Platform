import html from "./markup/Gallery.html?raw";
import "../styles/pages/gallery.css";
import PageRenderer from "../components/PageRenderer";

export default function Gallery() {
  return <PageRenderer siteNav slug="gallery" html={html} title="Gallery - Startup" />;
}
