import html from "./markup/FreelancerApplication.html?raw";
import "../styles/pages/freelancer-application.css";
import PageRenderer from "../components/PageRenderer";

export default function FreelancerApplication() {
  return <PageRenderer siteNav slug="freelancer-application" html={html} title="Freelancer Registration - Startup" />;
}
