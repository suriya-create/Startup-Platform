import html from "./markup/AboutUs.html?raw";
import "../styles/pages/about-us.css";
import PageRenderer from "../components/PageRenderer";

export default function AboutUs() {
  return <PageRenderer siteNav slug="about-us" html={html} title="About Startup | Empowering Talent. Inspiring Innovation. Creating Opportunities." />;
}
