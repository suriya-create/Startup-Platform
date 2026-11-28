import html from "./markup/ProfessionalApplication.html?raw";
import "../styles/pages/professional-application.css";
import PageRenderer from "../components/PageRenderer";

export default function ProfessionalApplication() {
  return <PageRenderer siteNav slug="professional-application" html={html} title="Professional Onboarding - Startup" />;
}
