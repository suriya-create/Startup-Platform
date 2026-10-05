import html from "./markup/Index.html?raw";
import "../styles/pages/index.css";
import PageRenderer from "../components/PageRenderer";

export default function Index() {
  return <PageRenderer siteNav slug="index" html={html} title="Startup | Everyone Has Talent. Everyone Deserves an Opportunity." />;
}
