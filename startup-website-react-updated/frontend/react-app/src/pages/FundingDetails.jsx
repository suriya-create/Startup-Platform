import html from "./markup/FundingDetails.html?raw";
import "../styles/pages/funding-details.css";
import PageRenderer from "../components/PageRenderer";

export default function FundingDetails() {
  return <PageRenderer slug="funding-details" html={html} title="Funding Program Details - Startup" />;
}
