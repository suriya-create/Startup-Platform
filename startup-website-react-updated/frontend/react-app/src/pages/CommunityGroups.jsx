import html from "./markup/CommunityGroups.html?raw";
import "../styles/pages/community-groups.css";
import PageRenderer from "../components/PageRenderer";

export default function CommunityGroups() {
  return <PageRenderer siteNav slug="community-groups" html={html} title="Community Groups - Startup" />;
}
