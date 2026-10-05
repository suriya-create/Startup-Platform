import html from "./markup/Resources.html?raw";
import "../styles/pages/resources.css";
import PageRenderer from "../components/PageRenderer";

export default function Resources() {
  return <PageRenderer siteNav slug="resources" html={html} title="Career Resources - Startup" />;
}
