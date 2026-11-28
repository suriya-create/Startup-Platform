from rest_framework import serializers
from .models import Comment, Follow, Group, Post


class GroupSerializer(serializers.ModelSerializer):
    member_count = serializers.IntegerField(source="members.count", read_only=True)
    is_member = serializers.SerializerMethodField()

    class Meta:
        model = Group
        fields = ["id", "name", "description", "member_count", "is_member", "created_at"]
        read_only_fields = ["id", "created_at"]

    def get_is_member(self, obj):
        request = self.context.get("request")
        return bool(request and request.user.is_authenticated and obj.members.filter(id=request.user.id).exists())


class CommentSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.full_name", read_only=True)

    class Meta:
        model = Comment
        fields = ["id", "post", "author", "author_name", "content", "created_at"]
        read_only_fields = ["id", "author", "created_at"]


class PostSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.full_name", read_only=True)
    author_role = serializers.CharField(source="author.role", read_only=True)
    like_count = serializers.IntegerField(source="likes.count", read_only=True)
    comment_count = serializers.IntegerField(source="comments.count", read_only=True)
    is_liked = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = ["id", "author", "author_name", "author_role", "group", "post_type", "title",
                  "content", "image", "tags", "like_count", "comment_count", "is_liked", "created_at"]
        read_only_fields = ["id", "author", "created_at"]

    def get_is_liked(self, obj):
        request = self.context.get("request")
        return bool(request and request.user.is_authenticated and obj.likes.filter(id=request.user.id).exists())


class FollowSerializer(serializers.ModelSerializer):
    following_name = serializers.CharField(source="following.full_name", read_only=True)

    class Meta:
        model = Follow
        fields = ["id", "follower", "following", "following_name", "created_at"]
        read_only_fields = ["id", "follower", "created_at"]
