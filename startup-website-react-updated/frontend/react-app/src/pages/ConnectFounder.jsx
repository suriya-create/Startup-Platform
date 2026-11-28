import html from "./markup/ConnectFounder.html?raw";
import "../styles/pages/connect-founder.css";
import PageRenderer from "../components/PageRenderer";

export default function ConnectFounder() {
  return <PageRenderer siteNav slug="connect-founder" html={html} title="Connect with Founder - Startup" />;
}
