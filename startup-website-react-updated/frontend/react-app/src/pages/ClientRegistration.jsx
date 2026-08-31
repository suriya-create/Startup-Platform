import html from "./markup/ClientRegistration.html?raw";
import "../styles/pages/client-registration.css";
import PageRenderer from "../components/PageRenderer";

export default function ClientRegistration() {
  return <PageRenderer slug="client-registration" html={html} title="Client Registration - Startup" />;
}
