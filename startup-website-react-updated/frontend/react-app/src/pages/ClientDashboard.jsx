import html from "./markup/ClientDashboard.html?raw";
import "../styles/pages/client-dashboard.css";
import PageRenderer from "../components/PageRenderer";

export default function ClientDashboard() {
  return <PageRenderer siteNav slug="client-dashboard" html={html} title="Client Dashboard - Startup" />;
}
