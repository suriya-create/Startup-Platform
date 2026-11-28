import html from "./markup/BookSession.html?raw";
import "../styles/pages/book-session.css";
import PageRenderer from "../components/PageRenderer";

export default function BookSession() {
  return <PageRenderer siteNav slug="book-session" html={html} title="Book Session - Startup" />;
}
