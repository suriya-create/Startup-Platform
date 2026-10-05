import html from "./markup/NewBusinessPlan.html?raw";
import "../styles/pages/new-business-plan.css";
import PageRenderer from "../components/PageRenderer";

export default function NewBusinessPlan() {
  return <PageRenderer siteNav slug="new-business-plan" html={html} title="New Business Plan - Startup" />;
}
