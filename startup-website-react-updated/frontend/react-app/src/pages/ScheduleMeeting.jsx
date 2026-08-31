import html from "./markup/ScheduleMeeting.html?raw";
import "../styles/pages/schedule-meeting.css";
import PageRenderer from "../components/PageRenderer";

export default function ScheduleMeeting() {
  return <PageRenderer slug="schedule-meeting" html={html} title="Schedule Meeting - Startup" />;
}
