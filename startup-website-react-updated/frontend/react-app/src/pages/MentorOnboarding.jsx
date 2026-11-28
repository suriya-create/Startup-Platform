import html from "./markup/MentorOnboarding.html?raw";
import "../styles/pages/mentor-onboarding.css";
import PageRenderer from "../components/PageRenderer";

export default function MentorOnboarding() {
  return <PageRenderer siteNav slug="mentor-onboarding" html={html} title="Mentor Onboarding - Startup" />;
}
