import html from "./markup/InvestorOnboarding.html?raw";
import "../styles/pages/investor-onboarding.css";
import PageRenderer from "../components/PageRenderer";

export default function InvestorOnboarding() {
  return <PageRenderer siteNav slug="investor-onboarding" html={html} title="Investor Onboarding - Startup" />;
}
