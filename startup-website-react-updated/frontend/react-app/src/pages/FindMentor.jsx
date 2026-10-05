import html from "./markup/FindMentor.html?raw";
import "../styles/pages/find-mentor.css";
import PageRenderer from "../components/PageRenderer";

export default function FindMentor() {
  return <PageRenderer siteNav slug="find-mentor" html={html} title="Find a Mentor - Startup" />;
}
