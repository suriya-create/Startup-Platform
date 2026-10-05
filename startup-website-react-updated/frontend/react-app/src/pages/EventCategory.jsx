import html from "./markup/EventCategory.html?raw";
import "../styles/pages/event-category.css";
import PageRenderer from "../components/PageRenderer";

export default function EventCategory() {
  return <PageRenderer siteNav slug="event-category" html={html} title="Event Category - Startup" />;
}
