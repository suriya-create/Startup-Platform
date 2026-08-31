import html from "./markup/EmployerDashboard.html?raw";
import "../styles/pages/employer-dashboard.css";
import PageRenderer from "../components/PageRenderer";

export default function EmployerDashboard() {
  return <PageRenderer slug="employer-dashboard" html={html} title="Employer Dashboard - Startup" />;
}
