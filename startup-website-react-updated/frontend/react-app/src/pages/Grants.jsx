import html from "./markup/Grants.html?raw";
import "../styles/pages/grants.css";
import PageRenderer from "../components/PageRenderer";

export default function Grants() {
  return <PageRenderer slug="grants" html={html} title="Browse Grants - Startup" />;
}
