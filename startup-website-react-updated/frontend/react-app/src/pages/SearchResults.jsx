import html from "./markup/SearchResults.html?raw";
import "../styles/pages/search-results.css";
import PageRenderer from "../components/PageRenderer";

export default function SearchResults() {
  return <PageRenderer siteNav slug="search-results" html={html} title="Search Results - Startup" />;
}
