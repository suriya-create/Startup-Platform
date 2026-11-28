from django.conf import settings
from django.db import models
from core.models import BaseModel


class Group(BaseModel):
    name = models.CharField(max_length=150, unique=True)
    description = models.TextField(blank=True)
    members = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name="joined_groups", blank=True)

    class Meta:
        db_table = "community_groups"

    def __str__(self):
        return self.name


class Post(BaseModel):
    class PostType(models.TextChoices):
        TEXT = "text", "Text Post"
        BUSINESS_IDEA = "business_idea", "Business Idea"
        OPPORTUNITY = "opportunity", "Opportunity"
        EVENT = "event", "Event"
        ARTICLE = "article", "Article"
        POLL = "poll", "Poll"

    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="posts")
    group = models.ForeignKey(Group, on_delete=models.SET_NULL, null=True, blank=True, related_name="posts")
    post_type = models.CharField(max_length=20, choices=PostType.choices, default=PostType.TEXT)
    title = models.CharField(max_length=200, blank=True)
    content = models.TextField()
    image = models.ImageField(upload_to="post_images/", blank=True, null=True)
    tags = models.JSONField(default=list, blank=True)
    likes = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name="liked_posts", blank=True)

    class Meta:
        db_table = "community_posts"

    def __str__(self):
        return f"{self.author.email}: {self.content[:40]}"


class Comment(BaseModel):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name="comments")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    content = models.TextField()

    class Meta:
        db_table = "community_comments"

    def __str__(self):
        return f"Comment by {self.author.email}"


class Follow(BaseModel):
    follower = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="following")
    following = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="followers")

    class Meta:
        db_table = "community_follows"
        unique_together = ("follower", "following")

    def __str__(self):
        return f"{self.follower.email} -> {self.following.email}"
