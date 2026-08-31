# Startup Website — React Frontend

This is the full React conversion of the 80-page static site (`index.html` + 79 pages
under `pages/`). Every page, every link/button, and every asset path was carried over
and rewritten to work as a React + React Router single-page app.

## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

To build for production: `npm run build` (output in `dist/`), and preview it with
`npm run preview`.

## Folder structure

```
├── index.html                  # Vite entry (fonts/icons/Font Awesome that every page shared)
├── package.json
├── vite.config.js
├── public/
│   ├── images/                 # every image asset (flat, same clean names as before)
│   └── scripts/pages/          # each page's original vanilla-JS behavior file
├── src/
│   ├── main.jsx                # React root + BrowserRouter
│   ├── App.jsx                 # <Routes> — one <Route> per page
│   ├── components/
│   │   └── PageRenderer.jsx    # shared shell every page renders through
│   ├── hooks/
│   │   ├── useInternalLinkNav.js  # makes in-page links use client-side routing
│   │   └── usePageScript.js       # loads/unloads a page's script on mount/unmount
│   ├── pages/
│   │   ├── Index.jsx, AboutUs.jsx, Skills.jsx, ... (80 files, one per route)
│   │   ├── NotFound.jsx
│   │   └── markup/              # each page's HTML content (imported with `?raw`)
│   └── styles/
│       ├── global.css           # tiny shared reset (smooth scroll, margin reset)
│       └── pages/                # each page's CSS, scoped (see below)
```

## Route map

Every one of the original 80 pages has its own route and component:

| Route | Component |
|---|---|
| / | src/pages/Index.jsx |
| /about-us | src/pages/AboutUs.jsx |
| /ai-get-started | src/pages/AiGetStarted.jsx |
| /apply-funding | src/pages/ApplyFunding.jsx |
| /ask-ai | src/pages/AskAi.jsx |
| /book-session | src/pages/BookSession.jsx |
| /category | src/pages/Category.jsx |
| /client-dashboard | src/pages/ClientDashboard.jsx |
| /client-registration | src/pages/ClientRegistration.jsx |
| /community-category | src/pages/CommunityCategory.jsx |
| /community-collab | src/pages/CommunityCollab.jsx |
| /community-dashboard | src/pages/CommunityDashboard.jsx |
| /community-feed | src/pages/CommunityFeed.jsx |
| /community-groups | src/pages/CommunityGroups.jsx |
| /community-onboarding | src/pages/CommunityOnboarding.jsx |
| /community | src/pages/Community.jsx |
| /company-dashboard | src/pages/CompanyDashboard.jsx |
| /company-registration | src/pages/CompanyRegistration.jsx |
| /connect-founder | src/pages/ConnectFounder.jsx |
| /connect-mentor | src/pages/ConnectMentor.jsx |
| /contact-form | src/pages/ContactForm.jsx |
| /contact-us | src/pages/ContactUs.jsx |
| /documentation | src/pages/Documentation.jsx |
| /employer-dashboard | src/pages/EmployerDashboard.jsx |
| /event-category | src/pages/EventCategory.jsx |
| /event-highlights | src/pages/EventHighlights.jsx |
| /event-partner-registration | src/pages/EventPartnerRegistration.jsx |
| /event-registration | src/pages/EventRegistration.jsx |
| /events-discovery | src/pages/EventsDiscovery.jsx |
| /events | src/pages/Events.jsx |
| /features | src/pages/Features.jsx |
| /find-funding | src/pages/FindFunding.jsx |
| /find-mentor | src/pages/FindMentor.jsx |
| /find-work-role | src/pages/FindWorkRole.jsx |
| /findwork-application | src/pages/FindworkApplication.jsx |
| /founder-application | src/pages/FounderApplication.jsx |
| /founder-dashboard | src/pages/FounderDashboard.jsx |
| /freelancer-application | src/pages/FreelancerApplication.jsx |
| /funding-details | src/pages/FundingDetails.jsx |
| /funding-opportunities | src/pages/FundingOpportunities.jsx |
| /funding | src/pages/Funding.jsx |
| /gallery | src/pages/Gallery.jsx |
| /get-started | src/pages/GetStarted.jsx |
| /grant-details | src/pages/GrantDetails.jsx |
| /grants | src/pages/Grants.jsx |
| /growth-plan | src/pages/GrowthPlan.jsx |
| /hire-professional | src/pages/HireProfessional.jsx |
| /hire-talent-application | src/pages/HireTalentApplication.jsx |
| /hire-talent-role | src/pages/HireTalentRole.jsx |
| /invest-now | src/pages/InvestNow.jsx |
| /investment-categories | src/pages/InvestmentCategories.jsx |
| /investment-opportunities | src/pages/InvestmentOpportunities.jsx |
| /investor-dashboard | src/pages/InvestorDashboard.jsx |
| /investor-onboarding | src/pages/InvestorOnboarding.jsx |
| /investors | src/pages/Investors.jsx |
| /learning-center | src/pages/LearningCenter.jsx |
| /loan-programs | src/pages/LoanPrograms.jsx |
| /login | src/pages/Login.jsx |
| /mentor-category | src/pages/MentorCategory.jsx |
| /mentor-dashboard | src/pages/MentorDashboard.jsx |
| /mentor-onboarding | src/pages/MentorOnboarding.jsx |
| /mentor-profile | src/pages/MentorProfile.jsx |
| /mentors | src/pages/Mentors.jsx |
| /new-business-plan | src/pages/NewBusinessPlan.jsx |
| /pricing | src/pages/Pricing.jsx |
| /professional-application | src/pages/ProfessionalApplication.jsx |
| /professional-dashboard | src/pages/ProfessionalDashboard.jsx |
| /professional-profile | src/pages/ProfessionalProfile.jsx |
| /resources | src/pages/Resources.jsx |
| /schedule-investor-meeting | src/pages/ScheduleInvestorMeeting.jsx |
| /schedule-meeting | src/pages/ScheduleMeeting.jsx |
| /search-results | src/pages/SearchResults.jsx |
| /skills | src/pages/Skills.jsx |
| /sponsor-dashboard | src/pages/SponsorDashboard.jsx |
| /sponsor-onboarding | src/pages/SponsorOnboarding.jsx |
| /sponsors | src/pages/Sponsors.jsx |
| /startup-details | src/pages/StartupDetails.jsx |
| /startup-ideas | src/pages/StartupIdeas.jsx |
| /startup | src/pages/Startup.jsx |
| /upcoming-events | src/pages/UpcomingEvents.jsx |

Any unmatched URL falls through to `NotFound.jsx` instead of a broken 404.

## How the conversion works

With 80 fully custom, independently-styled pages, hand-rewriting every page into
JSX element-by-element wasn't realistic without a serious risk of visually breaking
things. Instead, each page went through an automated pipeline that:

1. **Parses the original HTML** and pulls out the `<body>` content as that page's markup.
2. **Rewrites every internal link, image `src`, and CSS `url()`** from the old relative
   paths (`pages/about-us.html`, `../images/logo.png`, `../../images/footer-bg.png`, ...)
   to real app routes and `/images/...` paths.
3. **Scopes each page's CSS** under a `.page-<slug>` class (e.g. `.page-about-us`), so
   pages that use the same class names (`.navbar`, `.hero`, `.card`, etc.) with different
   styling never collide once bundled together in one app. `:root`/`body` rules become
   `.page-<slug>` itself; `@media`/`@keyframes` are preserved correctly.
4. **Keeps each page's original vanilla-JS behavior file** (menu toggles, tabs, the
   keyword search redirect, etc.) — copied to `public/scripts/pages/` and loaded/removed
   automatically when that page mounts/unmounts (`usePageScript`), so existing interactive
   behavior keeps working with no rewrite needed.
5. **Renders the markup through `PageRenderer`**, which mounts it, applies the scoped CSS
   class, sets `document.title`, and — via `useInternalLinkNav` — intercepts clicks on any
   internal `<a href="...">` so they navigate through React Router (no full page reload)
   instead of a real browser navigation, while external/`mailto:`/`tel:`/`#` links are left
   untouched.

The result: every page is a real, routed React component, every button/menu link
navigates to the correct page client-side, and the visual design, content, and existing
JS interactions are preserved exactly as they were.

## Fixed while converting

- `pages/skills.html`'s missing `bg.jpg` background reference (a pre-existing issue,
  not introduced by this conversion) now points at the closest existing asset,
  `images/bg.png`.
- A handful of the original JS files had a client-side "search → redirect" feature
  that still pointed at pre-rename filenames (`home.html`, `about us.html`,
  `Contact us.html`, `Investors.html`). Those now point at the correct routes
  (`/`, `/about-us`, `/contact-us`, `/investors`).

## If you want true JSX pages later

This approach intentionally favors **zero visual regressions across 80 pages** over
hand-authoring JSX. If/when you want a specific page (e.g. the homepage, or your most
important funnel pages) rebuilt as native JSX with real componentized sections
(`<Navbar />`, `<Hero />`, `<Footer />`, shared across pages instead of duplicated),
that's a good next incremental step — happy to do that page-by-page.
