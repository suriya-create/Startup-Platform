import html from "./markup/CompanyRegistration.html?raw";
import "../styles/pages/company-registration.css";
import PageRenderer from "../components/PageRenderer";

export default function CompanyRegistration() {
  return <PageRenderer slug="company-registration" html={html} title="Company Registration - Startup" />;
}
