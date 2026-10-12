import html from "./markup/AiGetStarted.html?raw";
import "../styles/pages/ai-get-started.css";
import "../styles/ai-hub-white-text.css";
import PageRenderer from "../components/PageRenderer";

export default function AiGetStarted() {
  return <PageRenderer slug="ai-get-started" html={html} title="Get Started — AI Hub" />;
}
