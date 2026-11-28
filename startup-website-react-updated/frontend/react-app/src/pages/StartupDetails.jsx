import html from "./markup/StartupDetails.html?raw";
import "../styles/pages/startup-details.css";
import PageRenderer from "../components/PageRenderer";

export default function StartupDetails() {
  return <PageRenderer siteNav slug="startup-details" html={html} title="Startup Details - Startup" />;
}
