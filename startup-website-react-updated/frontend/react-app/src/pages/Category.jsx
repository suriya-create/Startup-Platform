import html from "./markup/Category.html?raw";
import "../styles/pages/category.css";
import PageRenderer from "../components/PageRenderer";

export default function Category() {
  return <PageRenderer siteNav slug="category" html={html} title="Explore Category - Startup" />;
}
