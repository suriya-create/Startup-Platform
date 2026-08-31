import html from "./markup/CommunityOnboarding.html?raw";
import "../styles/pages/community-onboarding.css";
import PageRenderer from "../components/PageRenderer";

export default function CommunityOnboarding() {
  return <PageRenderer slug="community-onboarding" html={html} title="Community Member Onboarding - Startup" />;
}
