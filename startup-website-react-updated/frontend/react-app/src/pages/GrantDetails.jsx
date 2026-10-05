import html from "./markup/GrantDetails.html?raw";
import "../styles/pages/grant-details.css";
import PageRenderer from "../components/PageRenderer";

export default function GrantDetails() {
  return <PageRenderer siteNav slug="grant-details" html={html} title="Grant Details - Startup" />;
}
