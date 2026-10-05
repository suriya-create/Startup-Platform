import html from "./markup/EventPartnerRegistration.html?raw";
import "../styles/pages/event-partner-registration.css";
import PageRenderer from "../components/PageRenderer";

export default function EventPartnerRegistration() {
  return <PageRenderer siteNav slug="event-partner-registration" html={html} title="Become an Event Partner - Startup" />;
}
