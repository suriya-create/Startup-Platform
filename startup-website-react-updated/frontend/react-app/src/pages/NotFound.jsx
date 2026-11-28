import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div style={{ padding: "80px 20px", textAlign: "center", fontFamily: "sans-serif" }}>
      <h1>404 — Page not found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <Link to="/">Go back home</Link>
    </div>
  );
}
