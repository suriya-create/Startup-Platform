import html from "./markup/SponsorOnboarding.html?raw";
import "../styles/pages/sponsor-onboarding.css";
import PageRenderer from "../components/PageRenderer";

export default function SponsorOnboarding() {
  return <PageRenderer siteNav slug="sponsor-onboarding" html={html} title="Sponsor Onboarding - Startup" />;
}
