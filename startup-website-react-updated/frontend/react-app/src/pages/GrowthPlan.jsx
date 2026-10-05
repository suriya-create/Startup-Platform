import html from "./markup/GrowthPlan.html?raw";
import "../styles/pages/growth-plan.css";
import PageRenderer from "../components/PageRenderer";

export default function GrowthPlan() {
  return <PageRenderer siteNav slug="growth-plan" html={html} title="Growth Plan - Startup" />;
}
