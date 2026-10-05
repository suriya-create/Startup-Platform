import html from "./markup/ConnectMentor.html?raw";
import "../styles/pages/connect-mentor.css";
import PageRenderer from "../components/PageRenderer";

export default function ConnectMentor() {
  return <PageRenderer siteNav slug="connect-mentor" html={html} title="Connect with Mentor - Startup" />;
}
