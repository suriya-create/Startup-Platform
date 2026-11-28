import html from "./markup/Investors.html?raw";
import "../styles/pages/investors.css";
import PageRenderer from "../components/PageRenderer";

export default function Investors() {
  return <PageRenderer siteNav slug="investors" html={html} title="Investors | Startup" />;
}
