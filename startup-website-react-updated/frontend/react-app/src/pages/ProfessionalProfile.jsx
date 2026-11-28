import html from "./markup/ProfessionalProfile.html?raw";
import "../styles/pages/professional-profile.css";
import PageRenderer from "../components/PageRenderer";

export default function ProfessionalProfile() {
  return <PageRenderer siteNav slug="professional-profile" html={html} title="Professional Profile - Startup" />;
}
