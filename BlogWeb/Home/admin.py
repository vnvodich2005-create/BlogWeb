from django.contrib import admin
from .models import Category, Comment, Post


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
	list_display = ("name", "slug", "created_at")
	search_fields = ("name", "slug")
	prepopulated_fields = {"slug": ("name",)}


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
	list_display = ("title", "category", "author_name", "created_at")
	list_filter = ("category",)
	search_fields = ("title", "content", "author_name")
	prepopulated_fields = {"slug": ("title",)}


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
	list_display = ("post", "name", "created_at")
	search_fields = ("name", "body")
