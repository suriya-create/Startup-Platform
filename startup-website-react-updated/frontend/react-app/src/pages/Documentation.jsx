import html from "./markup/Documentation.html?raw";
import "../styles/pages/documentation.css";
import PageRenderer from "../components/PageRenderer";

export default function Documentation() {
  return <PageRenderer slug="documentation" html={html} title="Documentation — AI Hub" />;
}
