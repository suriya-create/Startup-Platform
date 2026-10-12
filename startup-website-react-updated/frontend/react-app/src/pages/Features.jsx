import html from "./markup/Features.html?raw";
import "../styles/pages/features.css";
import "../styles/ai-hub-white-text.css";
import PageRenderer from "../components/PageRenderer";

export default function Features() {
  return <PageRenderer slug="features" html={html} title="Features — AI Hub" />;
}
