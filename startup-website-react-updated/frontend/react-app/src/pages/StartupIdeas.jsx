import html from "./markup/StartupIdeas.html?raw";
import "../styles/pages/startup-ideas.css";
import PageRenderer from "../components/PageRenderer";

export default function StartupIdeas() {
  return <PageRenderer siteNav slug="startup-ideas" html={html} title="Startup Ideas - Startup" />;
}
