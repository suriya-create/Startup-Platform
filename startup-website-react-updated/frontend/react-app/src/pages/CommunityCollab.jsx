import html from "./markup/CommunityCollab.html?raw";
import "../styles/pages/community-collab.css";
import PageRenderer from "../components/PageRenderer";

export default function CommunityCollab() {
  return <PageRenderer siteNav slug="community-collab" html={html} title="Community Collaboration - Startup" />;
}
