import html from "./markup/ScheduleInvestorMeeting.html?raw";
import "../styles/pages/schedule-investor-meeting.css";
import PageRenderer from "../components/PageRenderer";

export default function ScheduleInvestorMeeting() {
  return <PageRenderer siteNav slug="schedule-investor-meeting" html={html} title="Schedule Investor Meeting - Startup" />;
}
