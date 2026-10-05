import html from "./markup/MentorDashboard.html?raw";
import "../styles/pages/mentor-dashboard.css";
import PageRenderer from "../components/PageRenderer";

export default function MentorDashboard() {
  return <PageRenderer siteNav slug="mentor-dashboard" html={html} title="Mentor Dashboard - Startup" />;
}
