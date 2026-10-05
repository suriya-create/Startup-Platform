import html from "./markup/FindFunding.html?raw";
import "../styles/pages/find-funding.css";
import PageRenderer from "../components/PageRenderer";

export default function FindFunding() {
  return <PageRenderer siteNav slug="find-funding" html={html} title="Find Funding - Startup" />;
}
