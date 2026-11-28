"""Single source of truth for every role's registration steps.

Step kinds:
  account   - handled by the accounts app (register / verify email); no role data
  data      - saves `fields` onto the role profile; `required` must be non-empty to complete it
  review    - read-only review before submission
  submitted - final state, reached through the submit endpoint
"""
from . import models as m

IMG = {"exts": {".jpg", ".jpeg", ".png", ".webp"}, "max_mb": 2, "single": True, "image": True}
DOC = {"exts": {".pdf", ".doc", ".docx", ".ppt", ".pptx"}, "max_mb": 10, "single": False}
DOC_OR_IMG = {"exts": {".pdf", ".doc", ".docx", ".ppt", ".pptx", ".jpg", ".jpeg", ".png"}, "max_mb": 10, "single": False}

DOC_KINDS = {
    "profile_photo": IMG, "startup_logo": IMG, "company_logo": IMG, "organization_logo": IMG,
    "business_document": DOC, "pitch_deck": DOC, "business_plan": DOC,
    "registration_certificate": DOC_OR_IMG, "supporting_document": DOC_OR_IMG,
    "resume": DOC, "certificate": DOC_OR_IMG, "portfolio_file": DOC_OR_IMG, "verification_document": DOC_OR_IMG,
}
MAX_DOCS_PER_KIND = 10


def step(key, title, kind="data", fields=(), required=(), docs=()):
    return {"key": key, "title": title, "kind": kind, "fields": list(fields), "required": list(required), "docs": list(docs)}


REGISTER = step("register", "Register", "account")
VERIFY = step("verify_email", "Verify Email", "account")
REVIEW = step("review", "Review", "review")
SUBMITTED = step("submitted", "Submitted", "submitted")
PERSONAL = ["location", "professional_title", "bio", "linkedin_url", "website_url"]

ROLE_CONFIG = {
    "founder": {
        "label": "Startup Founder", "model": m.FounderRoleProfile, "dashboard": "/founder-dashboard",
        "steps": [
            REGISTER, VERIFY,
            step("profile", "Profile", fields=PERSONAL, required=["location", "professional_title"], docs=["profile_photo"]),
            step("startup_info", "Startup Info", fields=["startup_name", "industry", "startup_stage", "founded_date", "startup_description", "startup_website", "startup_location"],
                 required=["startup_name", "industry", "startup_stage", "startup_description"], docs=["startup_logo"]),
            step("business_info", "Business Info", fields=["business_model", "problem_statement", "proposed_solution", "target_audience", "market_opportunity", "competitors", "revenue_model"],
                 required=["business_model", "problem_statement", "proposed_solution", "target_audience"]),
            step("business_plan", "Business Plan", fields=["executive_summary", "vision_mission", "products_services", "marketing_strategy", "business_strategy", "financial_overview"],
                 required=["executive_summary", "vision_mission"], docs=["business_plan"]),
            step("team", "Team", fields=["founder_details", "cofounder_details", "team_members", "team_roles", "skills_experience", "team_linkedin_profiles"], required=["founder_details"]),
            step("funding", "Funding", fields=["funding_requirement", "funding_stage", "investment_amount", "current_funding_status", "previous_investments", "use_of_funds"],
                 required=["funding_requirement", "funding_stage", "use_of_funds"]),
            step("documents", "Documents", docs=["business_document", "pitch_deck", "business_plan", "registration_certificate", "supporting_document"]),
            REVIEW, SUBMITTED,
        ],
    },
    "professional": {
        "label": "Professional", "model": m.ProfessionalRoleProfile, "dashboard": "/professional-dashboard",
        "steps": [
            REGISTER, VERIFY,
            step("personal_profile", "Personal Profile", fields=PERSONAL, required=["location", "professional_title"], docs=["profile_photo"]),
            step("professional_info", "Professional Information", fields=["current_company", "years_experience", "industry", "employment_status"], required=["industry", "years_experience"]),
            step("skills_experience", "Skills and Experience", fields=["skills", "work_experience"], required=["skills"]),
            step("portfolio", "Portfolio", fields=["portfolio_url", "github_url"], docs=["portfolio_file"]),
            step("education", "Education and Certifications", fields=["education", "certifications"], required=["education"], docs=["certificate"]),
            step("career_preferences", "Career Preferences", fields=["preferred_roles", "employment_type", "preferred_locations", "expected_salary", "salary_currency", "notice_period"], required=["preferred_roles", "employment_type"]),
            step("documents", "Documents", docs=["resume", "certificate", "supporting_document"]),
            REVIEW, SUBMITTED,
        ],
    },
    "freelancer": {
        "label": "Freelancer", "model": m.FreelancerRoleProfile, "dashboard": "/freelancer-dashboard",
        "steps": [
            REGISTER, VERIFY,
            step("personal_profile", "Personal Profile", fields=PERSONAL, required=["location", "professional_title"], docs=["profile_photo"]),
            step("freelance_info", "Freelance Information", fields=["business_name", "years_freelancing", "industry"], required=["industry"]),
            step("services", "Services", fields=["services_offered", "service_description"], required=["services_offered"]),
            step("skills_experience", "Skills and Experience", fields=["skills", "work_experience"], required=["skills"]),
            step("portfolio", "Portfolio", fields=["portfolio_url", "project_examples"], docs=["portfolio_file"]),
            step("pricing_availability", "Pricing and Availability", fields=["hourly_rate", "project_rate", "rate_currency", "availability", "preferred_work_type", "payment_preferences"], required=["availability", "preferred_work_type"]),
            step("documents", "Documents", docs=["resume", "certificate", "supporting_document"]),
            REVIEW, SUBMITTED,
        ],
    },
    "client": {
        "label": "Hire Talent (Employer)", "model": m.EmployerRoleProfile, "dashboard": "/employer-dashboard",
        "steps": [
            REGISTER, VERIFY,
            step("company_profile", "Company Profile", fields=["company_name", "company_website", "company_location", "industry", "company_size", "professional_title"],
                 required=["company_name", "company_location", "industry"], docs=["company_logo"]),
            step("hiring_info", "Hiring Information", fields=["hiring_requirements", "positions_open"], required=["hiring_requirements"]),
            step("job_details", "Job Details", fields=["job_title", "job_description", "experience_level", "employment_type", "salary_min", "salary_max", "work_location"],
                 required=["job_title", "job_description", "employment_type"]),
            step("required_skills", "Required Skills", fields=["required_skills"], required=["required_skills"]),
            step("employment_preferences", "Employment Preferences", fields=["work_mode", "benefits"]),
            step("documents", "Documents", docs=["verification_document", "supporting_document"]),
            REVIEW, SUBMITTED,
        ],
    },
    "investor": {
        "label": "Investor", "model": m.InvestorRoleProfile, "dashboard": "/investor-dashboard",
        "steps": [
            REGISTER, VERIFY,
            step("personal_profile", "Personal Profile", fields=PERSONAL, required=["location"], docs=["profile_photo"]),
            step("investor_info", "Investor Information", fields=["investor_type", "organization", "investment_experience"], required=["investor_type"]),
            step("investment_preferences", "Investment Preferences", fields=["startup_stages", "investment_location", "previous_investments"], required=["startup_stages"]),
            step("industry_preferences", "Industry Preferences", fields=["preferred_industries"], required=["preferred_industries"]),
            step("investment_range", "Investment Range", fields=["min_investment", "max_investment", "investment_currency"], required=["min_investment", "max_investment"]),
            step("portfolio", "Portfolio", fields=["portfolio_website", "portfolio_description"], docs=["portfolio_file"]),
            step("documents", "Documents", docs=["verification_document", "supporting_document"]),
            REVIEW, SUBMITTED,
        ],
    },
    "mentor": {
        "label": "Mentor", "model": m.MentorRoleProfile, "dashboard": "/mentor-dashboard",
        "steps": [
            REGISTER, VERIFY,
            step("personal_profile", "Personal Profile", fields=PERSONAL, required=["location", "professional_title"], docs=["profile_photo"]),
            step("professional_experience", "Professional Experience", fields=["current_organization", "years_experience"], required=["years_experience"]),
            step("expertise", "Expertise", fields=["expertise", "industry_knowledge", "mentorship_topics"], required=["expertise", "mentorship_topics"]),
            step("mentorship_preferences", "Mentorship Preferences", fields=["mentorship_mode", "mentorship_goals"], required=["mentorship_mode"]),
            step("availability", "Availability", fields=["availability", "hours_per_week", "time_zone"], required=["availability"]),
            step("documents", "Documents", docs=["resume", "certificate"]),
            REVIEW, SUBMITTED,
        ],
    },
    "sponsor": {
        "label": "Sponsor", "model": m.SponsorRoleProfile, "dashboard": "/sponsor-dashboard",
        "steps": [
            REGISTER, VERIFY,
            step("organization_profile", "Organization Profile", fields=["contact_person", "organization_name", "organization_type", "industry", "website_url", "location"],
                 required=["contact_person", "organization_name", "organization_type"], docs=["organization_logo"]),
            step("sponsorship_info", "Sponsorship Information", fields=["sponsorship_type", "sponsorship_description"], required=["sponsorship_type"]),
            step("sponsorship_interests", "Sponsorship Interests", fields=["preferred_programs"], required=["preferred_programs"]),
            step("budget_contributions", "Budget and Contributions", fields=["sponsorship_budget", "budget_currency", "contribution_type"], required=["sponsorship_budget"]),
            step("benefits_preferences", "Benefits and Preferences", fields=["sponsorship_benefits", "sponsorship_preferences"]),
            step("documents", "Documents", docs=["verification_document", "supporting_document"]),
            REVIEW, SUBMITTED,
        ],
    },
    "community": {
        "label": "Community Member", "model": m.CommunityRoleProfile, "dashboard": "/community-dashboard",
        "steps": [
            REGISTER, VERIFY,
            step("personal_profile", "Personal Profile", fields=PERSONAL, required=["location"], docs=["profile_photo"]),
            step("professional_interests", "Professional Interests", fields=["interests", "industry"], required=["interests"]),
            step("skills", "Skills", fields=["skills"], required=["skills"]),
            step("community_preferences", "Community Preferences", fields=["community_groups", "preferred_activities"]),
            REVIEW, SUBMITTED,
        ],
    },
}

REGISTRABLE_ROLES = tuple(ROLE_CONFIG)


def all_fields(role):
    out = []
    for s in ROLE_CONFIG[role]["steps"]:
        for f in s["fields"]:
            if f not in out:
                out.append(f)
    return out


def get_step(role, key):
    for i, s in enumerate(ROLE_CONFIG[role]["steps"], start=1):
        if s["key"] == key:
            return i, s
    return None, None
