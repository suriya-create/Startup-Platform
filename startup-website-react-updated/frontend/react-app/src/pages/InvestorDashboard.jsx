import html from "./markup/InvestorDashboard.html?raw";
import "../styles/pages/investor-dashboard.css";
import PageRenderer from "../components/PageRenderer";

export default function InvestorDashboard() {
  return <PageRenderer siteNav slug="investor-dashboard" html={html} title="Investor Dashboard - Startup" />;
}
