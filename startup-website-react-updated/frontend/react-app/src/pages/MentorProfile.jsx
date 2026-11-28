import html from "./markup/MentorProfile.html?raw";
import "../styles/pages/mentor-profile.css";
import PageRenderer from "../components/PageRenderer";

export default function MentorProfile() {
  return <PageRenderer siteNav slug="mentor-profile" html={html} title="Mentor Profile - Startup" />;
}
