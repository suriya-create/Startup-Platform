import { Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import AboutUs from "./pages/AboutUs";
import AiGetStarted from "./pages/AiGetStarted";
import ApplyFunding from "./pages/ApplyFunding";
import ProtectedRoute from "./components/ProtectedRoute";
import ScrollToTop from "./components/ScrollToTop";
import OAuthCallback from "./pages/OAuthCallback";
import AskAi from "./pages/AskAi";
import BookSession from "./pages/BookSession";
import Category from "./pages/Category";
import ClientDashboard from "./pages/ClientDashboard";
import ClientRegistration from "./pages/ClientRegistration";
import CommunityCategory from "./pages/CommunityCategory";
import CommunityCollab from "./pages/CommunityCollab";
import CommunityDashboard from "./pages/CommunityDashboard";
import CommunityFeed from "./pages/CommunityFeed";
import CommunityGroups from "./pages/CommunityGroups";
import CommunityOnboarding from "./pages/CommunityOnboarding";
import Community from "./pages/Community";
import CompanyDashboard from "./pages/CompanyDashboard";
import CompanyRegistration from "./pages/CompanyRegistration";
import ConnectFounder from "./pages/ConnectFounder";
import ConnectMentor from "./pages/ConnectMentor";
import ContactForm from "./pages/ContactForm";
import ContactUs from "./pages/ContactUs";
import Documentation from "./pages/Documentation";
import EmployerDashboard from "./pages/EmployerDashboard";
import EventCategory from "./pages/EventCategory";
import EventHighlights from "./pages/EventHighlights";
import EventPartnerRegistration from "./pages/EventPartnerRegistration";
import EventRegistration from "./pages/EventRegistration";
import EventsDiscovery from "./pages/EventsDiscovery";
import Events from "./pages/Events";
import Features from "./pages/Features";
import FindFunding from "./pages/FindFunding";
import FindMentor from "./pages/FindMentor";
import FindWorkRole from "./pages/FindWorkRole";
import FindworkApplication from "./pages/FindworkApplication";
import FounderApplication from "./pages/FounderApplication";
import FounderDashboard from "./pages/FounderDashboard";
import FreelancerApplication from "./pages/FreelancerApplication";
import FundingDetails from "./pages/FundingDetails";
import FundingOpportunities from "./pages/FundingOpportunities";
import Funding from "./pages/Funding";
import Gallery from "./pages/Gallery";
import GetStarted from "./pages/GetStarted";
import GrantDetails from "./pages/GrantDetails";
import Grants from "./pages/Grants";
import GrowthPlan from "./pages/GrowthPlan";
import HireProfessional from "./pages/HireProfessional";
import HireTalentApplication from "./pages/HireTalentApplication";
import HireTalentRole from "./pages/HireTalentRole";
import InvestNow from "./pages/InvestNow";
import InvestmentCategories from "./pages/InvestmentCategories";
import InvestmentOpportunities from "./pages/InvestmentOpportunities";
import InvestorDashboard from "./pages/InvestorDashboard";
import InvestorOnboarding from "./pages/InvestorOnboarding";
import Investors from "./pages/Investors";
import LearningCenter from "./pages/LearningCenter";
import LoanPrograms from "./pages/LoanPrograms";
import Login from "./pages/Login";
import MentorCategory from "./pages/MentorCategory";
import MentorDashboard from "./pages/MentorDashboard";
import MentorOnboarding from "./pages/MentorOnboarding";
import MentorProfile from "./pages/MentorProfile";
import Mentors from "./pages/Mentors";
import NewBusinessPlan from "./pages/NewBusinessPlan";
import Pricing from "./pages/Pricing";
import ProfessionalApplication from "./pages/ProfessionalApplication";
import ProfessionalDashboard from "./pages/ProfessionalDashboard";
import ProfessionalProfile from "./pages/ProfessionalProfile";
import Resources from "./pages/Resources";
import ScheduleInvestorMeeting from "./pages/ScheduleInvestorMeeting";
import ScheduleMeeting from "./pages/ScheduleMeeting";
import SearchResults from "./pages/SearchResults";
import Skills from "./pages/Skills";
import SponsorDashboard from "./pages/SponsorDashboard";
import SponsorOnboarding from "./pages/SponsorOnboarding";
import Sponsors from "./pages/Sponsors";
import StartupDetails from "./pages/StartupDetails";
import StartupIdeas from "./pages/StartupIdeas";
import Startup from "./pages/Startup";
import UpcomingEvents from "./pages/UpcomingEvents";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <>
    <ScrollToTop />
    <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/ai-get-started" element={<AiGetStarted />} />
        <Route
          path="/apply-funding"
          element={
            <ProtectedRoute>
              <ApplyFunding />
            </ProtectedRoute>
          }
        />
        <Route path="/ask-ai" element={<AskAi />} />
        <Route path="/book-session" element={<BookSession />} />
        <Route path="/category" element={<Category />} />
        <Route path="/client-dashboard" element={<ClientDashboard />} />
        <Route path="/client-registration" element={<ClientRegistration />} />
        <Route path="/community-category" element={<CommunityCategory />} />
        <Route path="/community-collab" element={<CommunityCollab />} />
        <Route path="/community-dashboard" element={<CommunityDashboard />} />
        <Route path="/community-feed" element={<CommunityFeed />} />
        <Route path="/community-groups" element={<CommunityGroups />} />
        <Route path="/community-onboarding" element={<CommunityOnboarding />} />
        <Route path="/community" element={<Community />} />
        <Route path="/company-dashboard" element={<CompanyDashboard />} />
        <Route path="/company-registration" element={<CompanyRegistration />} />
        <Route path="/connect-founder" element={<ConnectFounder />} />
        <Route path="/connect-mentor" element={<ConnectMentor />} />
        <Route path="/contact-form" element={<ContactForm />} />
        <Route path="/contact-us" element={<ContactUs />} />
        <Route path="/documentation" element={<Documentation />} />
        <Route path="/employer-dashboard" element={<EmployerDashboard />} />
        <Route path="/event-category" element={<EventCategory />} />
        <Route path="/event-highlights" element={<EventHighlights />} />
        <Route path="/event-partner-registration" element={<EventPartnerRegistration />} />
        <Route path="/event-registration" element={<EventRegistration />} />
        <Route path="/events-discovery" element={<EventsDiscovery />} />
        <Route path="/events" element={<Events />} />
        <Route path="/features" element={<Features />} />
        <Route path="/find-funding" element={<FindFunding />} />
        <Route path="/find-mentor" element={<FindMentor />} />
        <Route path="/find-work-role" element={<FindWorkRole />} />
        <Route path="/findwork-application" element={<FindworkApplication />} />
        <Route path="/founder-application" element={<FounderApplication />} />
        <Route path="/oauth-callback" element={<OAuthCallback />} />
        <Route path="/founder-dashboard" element={<FounderDashboard />} />
        <Route path="/freelancer-application" element={<FreelancerApplication />} />
        <Route path="/funding-details" element={<FundingDetails />} />
        <Route path="/funding-opportunities" element={<FundingOpportunities />} />
        <Route path="/funding" element={<Funding />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/get-started" element={<GetStarted />} />
        <Route path="/grant-details" element={<GrantDetails />} />
        <Route path="/grants" element={<Grants />} />
        <Route path="/growth-plan" element={<GrowthPlan />} />
        <Route path="/hire-professional" element={<HireProfessional />} />
        <Route path="/hire-talent-application" element={<HireTalentApplication />} />
        <Route path="/hire-talent-role" element={<HireTalentRole />} />
        <Route path="/invest-now" element={<InvestNow />} />
        <Route path="/investment-categories" element={<InvestmentCategories />} />
        <Route path="/investment-opportunities" element={<InvestmentOpportunities />} />
        <Route path="/investor-dashboard" element={<InvestorDashboard />} />
        <Route path="/investor-onboarding" element={<InvestorOnboarding />} />
        <Route path="/investors" element={<Investors />} />
        <Route path="/learning-center" element={<LearningCenter />} />
        <Route path="/loan-programs" element={<LoanPrograms />} />
        <Route path="/login" element={<Login />} />
        <Route path="/mentor-category" element={<MentorCategory />} />
        <Route path="/mentor-dashboard" element={<MentorDashboard />} />
        <Route path="/mentor-onboarding" element={<MentorOnboarding />} />
        <Route path="/mentor-profile" element={<MentorProfile />} />
        <Route path="/mentors" element={<Mentors />} />
        <Route path="/new-business-plan" element={<NewBusinessPlan />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/professional-application" element={<ProfessionalApplication />} />
        <Route path="/professional-dashboard" element={<ProfessionalDashboard />} />
        <Route path="/professional-profile" element={<ProfessionalProfile />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/schedule-investor-meeting" element={<ScheduleInvestorMeeting />} />
        <Route path="/schedule-meeting" element={<ScheduleMeeting />} />
        <Route path="/search-results" element={<SearchResults />} />
        <Route path="/skills" element={<Skills />} />
        <Route path="/sponsor-dashboard" element={<SponsorDashboard />} />
        <Route path="/sponsor-onboarding" element={<SponsorOnboarding />} />
        <Route path="/sponsors" element={<Sponsors />} />
        <Route path="/startup-details" element={<StartupDetails />} />
        <Route path="/startup-ideas" element={<StartupIdeas />} />
        <Route path="/startup" element={<Startup />} />
        <Route path="/upcoming-events" element={<UpcomingEvents />} />
        <Route path="*" element={<NotFound />} />
    </Routes>
    </>
  );
}
