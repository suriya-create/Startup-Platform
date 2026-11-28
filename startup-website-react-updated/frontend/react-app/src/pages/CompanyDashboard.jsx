import html from "./markup/CompanyDashboard.html?raw";
import "../styles/pages/company-dashboard.css";
import PageRenderer from "../components/PageRenderer";

export default function CompanyDashboard() {
  return <PageRenderer siteNav slug="company-dashboard" html={html} title="Company Dashboard - Startup" />;
}
