import html from "./markup/InvestNow.html?raw";
import "../styles/pages/invest-now.css";
import PageRenderer from "../components/PageRenderer";

export default function InvestNow() {
  return <PageRenderer slug="invest-now" html={html} title="Invest Now - Startup" />;
}
