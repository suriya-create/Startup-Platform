from rest_framework import serializers
from .models import JobApplication, JobPosting, Review, SkillCategory


class SkillCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SkillCategory
        fields = ["id", "name", "slug", "icon"]


class JobPostingSerializer(serializers.ModelSerializer):
    posted_by_name = serializers.CharField(source="posted_by.full_name", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    applicant_count = serializers.IntegerField(source="applications.count", read_only=True)

    class Meta:
        model = JobPosting
        fields = ["id", "posted_by", "posted_by_name", "category", "category_name", "title", "description",
                  "skills_required", "employment_type", "work_mode", "salary_min", "salary_max",
                  "location", "experience_level", "is_active", "applicant_count", "created_at"]
        read_only_fields = ["id", "posted_by", "created_at"]


class JobApplicationSerializer(serializers.ModelSerializer):
    applicant_name = serializers.CharField(source="applicant.full_name", read_only=True)
    job_title = serializers.CharField(source="job.title", read_only=True)

    class Meta:
        model = JobApplication
        fields = ["id", "job", "job_title", "applicant", "applicant_name", "cover_letter",
                  "resume", "expected_salary", "status", "created_at"]
        read_only_fields = ["id", "applicant", "status", "created_at"]


class ReviewSerializer(serializers.ModelSerializer):
    reviewer_name = serializers.CharField(source="reviewer.full_name", read_only=True)

    class Meta:
        model = Review
        fields = ["id", "reviewer", "reviewer_name", "reviewee", "rating", "comment", "created_at"]
        read_only_fields = ["id", "reviewer", "created_at"]

    def validate_rating(self, value):
        if not 1 <= value <= 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value
