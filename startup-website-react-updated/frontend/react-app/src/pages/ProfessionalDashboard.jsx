import html from "./markup/ProfessionalDashboard.html?raw";
import "../styles/pages/professional-dashboard.css";
import PageRenderer from "../components/PageRenderer";

export default function ProfessionalDashboard() {
  return <PageRenderer siteNav slug="professional-dashboard" html={html} title="Professional Dashboard - Startup" />;
}
