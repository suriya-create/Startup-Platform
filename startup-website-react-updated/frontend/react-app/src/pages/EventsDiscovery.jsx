import html from "./markup/EventsDiscovery.html?raw";
import "../styles/pages/events-discovery.css";
import PageRenderer from "../components/PageRenderer";

export default function EventsDiscovery() {
  return <PageRenderer siteNav slug="events-discovery" html={html} title="Explore Events - Startup" />;
}
