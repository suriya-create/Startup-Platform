import html from "./markup/CommunityFeed.html?raw";
import "../styles/pages/community-feed.css";
import PageRenderer from "../components/PageRenderer";

export default function CommunityFeed() {
  return <PageRenderer siteNav slug="community-feed" html={html} title="Community Feed - Startup" />;
}
