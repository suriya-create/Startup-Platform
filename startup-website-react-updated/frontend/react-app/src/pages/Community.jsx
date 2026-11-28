import html from "./markup/Community.html?raw";
import "../styles/pages/community.css";
import PageRenderer from "../components/PageRenderer";

export default function Community() {
  return <PageRenderer siteNav slug="community" html={html} title="Startup Community - Startup" />;
}
