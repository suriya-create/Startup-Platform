import html from "./markup/Skills.html?raw";
import "../styles/pages/skills.css";
import PageRenderer from "../components/PageRenderer";

export default function Skills() {
  return <PageRenderer siteNav slug="skills" html={html} title="Skills Marketplace - Startup" />;
}
