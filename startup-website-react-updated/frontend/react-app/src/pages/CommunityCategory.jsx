import html from "./markup/CommunityCategory.html?raw";
import "../styles/pages/community-category.css";
import PageRenderer from "../components/PageRenderer";

export default function CommunityCategory() {
  return <PageRenderer slug="community-category" html={html} title="Community Category - Startup" />;
}
