import html from "./markup/LoanPrograms.html?raw";
import "../styles/pages/loan-programs.css";
import PageRenderer from "../components/PageRenderer";

export default function LoanPrograms() {
  return <PageRenderer siteNav slug="loan-programs" html={html} title="Loan Programs - Startup" />;
}
