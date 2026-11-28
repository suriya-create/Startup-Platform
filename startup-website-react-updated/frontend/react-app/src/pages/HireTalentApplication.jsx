import html from "./markup/HireTalentApplication.html?raw";
import "../styles/pages/hire-talent-application.css";
import PageRenderer from "../components/PageRenderer";

export default function HireTalentApplication() {
  return <PageRenderer siteNav slug="hire-talent-application" html={html} title="Hire Talent - Startup" />;
}
