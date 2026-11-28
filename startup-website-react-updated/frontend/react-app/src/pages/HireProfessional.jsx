import html from "./markup/HireProfessional.html?raw";
import "../styles/pages/hire-professional.css";
import PageRenderer from "../components/PageRenderer";

export default function HireProfessional() {
  return <PageRenderer siteNav slug="hire-professional" html={html} title="Hire Professional - Startup" />;
}
