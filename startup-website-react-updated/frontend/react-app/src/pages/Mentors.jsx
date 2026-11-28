import html from "./markup/Mentors.html?raw";
import "../styles/pages/mentors.css";
import PageRenderer from "../components/PageRenderer";

export default function Mentors() {
  return <PageRenderer siteNav slug="mentors" html={html} title="Mentor Network - Startup" />;
}
