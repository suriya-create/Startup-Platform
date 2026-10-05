import html from "./markup/EventRegistration.html?raw";
import "../styles/pages/event-registration.css";
import PageRenderer from "../components/PageRenderer";

export default function EventRegistration() {
  return <PageRenderer siteNav slug="event-registration" html={html} title="Event Registration - Startup" />;
}
