import html from "./markup/FounderDashboard.html?raw";
import "../styles/pages/founder-dashboard.css";
import PageRenderer from "../components/PageRenderer";

export default function FounderDashboard() {
  return <PageRenderer slug="founder-dashboard" html={html} title="Founder Dashboard - Startup" />;
}
