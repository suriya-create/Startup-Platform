import html from "./markup/HireTalentRole.html?raw";
import "../styles/pages/hire-talent-role.css";
import PageRenderer from "../components/PageRenderer";

export default function HireTalentRole() {
  return <PageRenderer slug="hire-talent-role" html={html} title="Hire Talent - Choose Your Role - Startup" />;
}
