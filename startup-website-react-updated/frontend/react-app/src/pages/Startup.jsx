import html from "./markup/Startup.html?raw";
import "../styles/pages/startup.css";
import PageRenderer from "../components/PageRenderer";

export default function Startup() {
  return <PageRenderer siteNav slug="startup" html={html} title="Startup | Turn Your Ideas into Successful Businesses" />;
}
