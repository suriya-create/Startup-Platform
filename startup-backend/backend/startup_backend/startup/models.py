from django.conf import settings
from django.db import models
from core.models import BaseModel


class StartupStage(models.TextChoices):
    IDEA = "idea", "Idea Stage"
    PROTOTYPE = "prototype", "Prototype"
    MVP = "mvp", "MVP"
    EARLY_REVENUE = "early_revenue", "Early Revenue"
    GROWTH = "growth", "Growth Stage"
    SCALING = "scaling", "Scaling"


class StartupProfile(BaseModel):
    founder = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="startups")
    name = models.CharField(max_length=150)
    logo = models.ImageField(upload_to="startup_logos/", blank=True, null=True)
    industry = models.CharField(max_length=100, blank=True)
    business_category = models.CharField(max_length=100, blank=True)
    stage = models.CharField(max_length=20, choices=StartupStage.choices, default=StartupStage.IDEA)
    website = models.URLField(blank=True)
    founded_year = models.PositiveSmallIntegerField(null=True, blank=True)
    team_size = models.PositiveSmallIntegerField(default=1)
    headquarters = models.CharField(max_length=150, blank=True)
    pitch_deck = models.FileField(upload_to="pitch_decks/", blank=True, null=True)
    is_published = models.BooleanField(default=False)

    class Meta:
        db_table = "startup_profiles"

    def __str__(self):
        return self.name


class TeamMember(BaseModel):
    startup = models.ForeignKey(StartupProfile, on_delete=models.CASCADE, related_name="team_members")
    name = models.CharField(max_length=150)
    position = models.CharField(max_length=100)
    skills = models.JSONField(default=list, blank=True)
    linkedin_url = models.URLField(blank=True)

    class Meta:
        db_table = "startup_team_members"

    def __str__(self):
        return f"{self.name} ({self.position})"


class BusinessPlan(BaseModel):
    startup = models.OneToOneField(StartupProfile, on_delete=models.CASCADE, related_name="business_plan")
    vision = models.TextField(blank=True)
    mission = models.TextField(blank=True)
    problem_statement = models.TextField(blank=True)
    solution = models.TextField(blank=True)
    target_market = models.TextField(blank=True)
    business_model = models.TextField(blank=True)
    revenue_model = models.TextField(blank=True)
    competitor_analysis = models.TextField(blank=True)
    marketing_strategy = models.TextField(blank=True)
    funding_needed = models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)
    is_submitted = models.BooleanField(default=False)

    class Meta:
        db_table = "business_plans"

    def __str__(self):
        return f"Business Plan - {self.startup.name}"


class GrowthPlan(BaseModel):
    startup = models.OneToOneField(StartupProfile, on_delete=models.CASCADE, related_name="growth_plan")
    current_revenue = models.CharField(max_length=100, blank=True)
    growth_objectives = models.TextField(blank=True)
    expansion_strategy = models.TextField(blank=True)
    hiring_requirements = models.TextField(blank=True)
    revenue_targets = models.CharField(max_length=150, blank=True)
    investment_required = models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)
    growth_roadmap = models.TextField(blank=True)

    class Meta:
        db_table = "growth_plans"

    def __str__(self):
        return f"Growth Plan - {self.startup.name}"


class Milestone(BaseModel):
    startup = models.ForeignKey(StartupProfile, on_delete=models.CASCADE, related_name="milestones")
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    target_date = models.DateField(null=True, blank=True)
    is_completed = models.BooleanField(default=False)

    class Meta:
        db_table = "startup_milestones"

    def __str__(self):
        return self.title


class BusinessIdea(BaseModel):
    founder = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="business_ideas")
    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=100, blank=True)
    industry = models.CharField(max_length=100, blank=True)
    image = models.ImageField(upload_to="idea_images/", blank=True, null=True)
    likes = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name="liked_ideas", blank=True)
    is_growth_idea = models.BooleanField(default=False)

    class Meta:
        db_table = "business_ideas"

    def __str__(self):
        return self.title


class IdeaComment(BaseModel):
    idea = models.ForeignKey(BusinessIdea, on_delete=models.CASCADE, related_name="comments")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    content = models.TextField()

    class Meta:
        db_table = "idea_comments"

    def __str__(self):
        return f"Comment by {self.author.email}"
