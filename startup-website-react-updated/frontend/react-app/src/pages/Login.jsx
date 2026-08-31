import html from "./markup/Login.html?raw";
import "../styles/pages/login.css";
import PageRenderer from "../components/PageRenderer";

export default function Login() {
  return <PageRenderer slug="login" html={html} title="Login — AI Hub" />;
}
