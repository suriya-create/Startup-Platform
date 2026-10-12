import html from "./markup/AskAi.html?raw";
import "../styles/pages/ask-ai.css";
import "../styles/ai-hub-white-text.css";
import PageRenderer from "../components/PageRenderer";

export default function AskAi() {
  return <PageRenderer slug="ask-ai" html={html} title="Build with AI Hub" />;
}
