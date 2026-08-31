import html from "./markup/LearningCenter.html?raw";
import "../styles/pages/learning-center.css";
import PageRenderer from "../components/PageRenderer";

export default function LearningCenter() {
  return <PageRenderer slug="learning-center" html={html} title="Learning Center - Startup" />;
}
