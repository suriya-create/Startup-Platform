import html from "./markup/UpcomingEvents.html?raw";
import "../styles/pages/upcoming-events.css";
import PageRenderer from "../components/PageRenderer";

export default function UpcomingEvents() {
  return <PageRenderer siteNav slug="upcoming-events" html={html} title="Upcoming Events - Startup" />;
}
