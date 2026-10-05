import html from "./markup/ContactForm.html?raw";
import "../styles/pages/contact-form.css";
import PageRenderer from "../components/PageRenderer";

export default function ContactForm() {
  return <PageRenderer siteNav slug="contact-form" html={html} title="Contact Us - Startup" />;
}
