import html from "./markup/EventHighlights.html?raw";
import "../styles/pages/event-highlights.css";
import PageRenderer from "../components/PageRenderer";

export default function EventHighlights() {
  return <PageRenderer siteNav slug="event-highlights" html={html} title="Event Highlights - Startup" />;
}
