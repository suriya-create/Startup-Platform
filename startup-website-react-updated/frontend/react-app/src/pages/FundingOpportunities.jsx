import html from "./markup/FundingOpportunities.html?raw";
import "../styles/pages/funding-opportunities.css";
import PageRenderer from "../components/PageRenderer";

export default function FundingOpportunities() {
  return <PageRenderer siteNav slug="funding-opportunities" html={html} title="Funding Opportunities - Startup" />;
}
