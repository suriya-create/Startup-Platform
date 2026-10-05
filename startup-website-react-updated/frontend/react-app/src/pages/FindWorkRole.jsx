import html from "./markup/FindWorkRole.html?raw";
import "../styles/pages/find-work-role.css";
import PageRenderer from "../components/PageRenderer";

export default function FindWorkRole() {
  return <PageRenderer siteNav slug="find-work-role" html={html} title="Find Work - Choose Your Role - Startup" />;
}
