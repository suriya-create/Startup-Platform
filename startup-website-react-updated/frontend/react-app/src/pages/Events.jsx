import html from "./markup/Events.html?raw";
import "../styles/pages/events.css";
import PageRenderer from "../components/PageRenderer";

export default function Events() {
  return <PageRenderer slug="events" html={html} title="Events & Gallery - Startup" />;
}
