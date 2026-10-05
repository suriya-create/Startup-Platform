import html from "./markup/Sponsors.html?raw";
import "../styles/pages/sponsors.css";
import PageRenderer from "../components/PageRenderer";

export default function Sponsors() {
  return <PageRenderer siteNav slug="sponsors" html={html} title="Find Sponsors - Startup" />;
}
