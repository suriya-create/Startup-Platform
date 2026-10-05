import html from "./markup/FindworkApplication.html?raw";
import "../styles/pages/findwork-application.css";
import PageRenderer from "../components/PageRenderer";

export default function FindworkApplication() {
  return <PageRenderer siteNav slug="findwork-application" html={html} title="Find Work - Startup" />;
}
