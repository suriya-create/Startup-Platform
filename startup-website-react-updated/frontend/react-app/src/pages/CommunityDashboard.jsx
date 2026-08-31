import html from "./markup/CommunityDashboard.html?raw";
import "../styles/pages/community-dashboard.css";
import PageRenderer from "../components/PageRenderer";

export default function CommunityDashboard() {
  return <PageRenderer slug="community-dashboard" html={html} title="Community Dashboard - Startup" />;
}
