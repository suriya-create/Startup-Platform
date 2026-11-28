import html from "./markup/MentorCategory.html?raw";
import "../styles/pages/mentor-category.css";
import PageRenderer from "../components/PageRenderer";

export default function MentorCategory() {
  return <PageRenderer siteNav slug="mentor-category" html={html} title="Mentor Category - Startup" />;
}
