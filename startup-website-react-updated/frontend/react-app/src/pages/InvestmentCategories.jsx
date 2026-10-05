import html from "./markup/InvestmentCategories.html?raw";
import "../styles/pages/investment-categories.css";
import PageRenderer from "../components/PageRenderer";

export default function InvestmentCategories() {
  return <PageRenderer siteNav slug="investment-categories" html={html} title="Investment Categories - Startup" />;
}
