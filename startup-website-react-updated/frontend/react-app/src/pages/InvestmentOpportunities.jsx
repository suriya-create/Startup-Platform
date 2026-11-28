import html from "./markup/InvestmentOpportunities.html?raw";
import "../styles/pages/investment-opportunities.css";
import PageRenderer from "../components/PageRenderer";

export default function InvestmentOpportunities() {
  return <PageRenderer siteNav slug="investment-opportunities" html={html} title="Investment Opportunities - Startup" />;
}
