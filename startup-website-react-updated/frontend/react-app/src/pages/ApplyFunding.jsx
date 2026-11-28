import html from "./markup/ApplyFunding.html?raw";
import "../styles/pages/apply-funding.css";
import PageRenderer from "../components/PageRenderer";

export default function ApplyFunding() {
  return <PageRenderer siteNav slug="apply-funding" html={html} title="Apply for Funding - Startup" />;
}
