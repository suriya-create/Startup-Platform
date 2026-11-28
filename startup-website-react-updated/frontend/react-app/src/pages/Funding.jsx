import html from "./markup/Funding.html?raw";
import "../styles/pages/funding.css";
import PageRenderer from "../components/PageRenderer";

export default function Funding() {
  return <PageRenderer siteNav slug="funding" html={html} title="Funding Opportunities - Startup" />;
}
