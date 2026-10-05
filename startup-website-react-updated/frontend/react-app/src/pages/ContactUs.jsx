import html from "./markup/ContactUs.html?raw";
import "../styles/pages/contact-us.css";
import PageRenderer from "../components/PageRenderer";

export default function ContactUs() {
  return <PageRenderer siteNav slug="contact-us" html={html} title="Contact Us | Startup" />;
}
