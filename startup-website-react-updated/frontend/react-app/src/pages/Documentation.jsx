import html from "./markup/Documentation.html?raw";
import "../styles/pages/documentation.css";
import "../styles/ai-hub-white-text.css";
import PageRenderer from "../components/PageRenderer";

export default function Documentation() {
  return <PageRenderer slug="documentation" html={html} title="Documentation — AI Hub" />;
}
