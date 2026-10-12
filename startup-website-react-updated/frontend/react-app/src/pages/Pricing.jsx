import html from "./markup/Pricing.html?raw";
import "../styles/pages/pricing.css";
import "../styles/ai-hub-white-text.css";
import PageRenderer from "../components/PageRenderer";

export default function Pricing() {
  return <PageRenderer slug="pricing" html={html} title="Pricing — AI Hub" />;
}
