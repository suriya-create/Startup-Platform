import html from "./markup/SponsorDashboard.html?raw";
import "../styles/pages/sponsor-dashboard.css";
import PageRenderer from "../components/PageRenderer";

export default function SponsorDashboard() {
  return <PageRenderer slug="sponsor-dashboard" html={html} title="Sponsor Dashboard - Startup" />;
}
