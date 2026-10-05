import html from "./markup/GetStarted.html?raw";
import "../styles/pages/get-started.css";
import PageRenderer from "../components/PageRenderer";

export default function GetStarted() {
  return <PageRenderer siteNav slug="get-started" html={html} title="Get Started - Startup" />;
}
