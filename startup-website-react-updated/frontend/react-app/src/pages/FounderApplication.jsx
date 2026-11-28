import html from "./markup/FounderApplication.html?raw";
import "../styles/pages/founder-application.css";
import PageRenderer from "../components/PageRenderer";

export default function FounderApplication() {
  return <PageRenderer siteNav slug="founder-application" html={html} title="Startup Founder Application - Startup" />;
}
