from django.db import models
from django.utils.text import slugify
from django.conf import settings
from django.contrib.auth import get_user_model
from django.db.models.signals import post_save
from django.dispatch import receiver


class Category(models.Model):
	name = models.CharField(max_length=120, unique=True)
	slug = models.SlugField(max_length=140, unique=True, blank=True)
	description = models.TextField(blank=True)
	created_at = models.DateTimeField(auto_now_add=True)

	class Meta:
		ordering = ["name"]

	def __str__(self) -> str:
		return self.name

	def save(self, *args, **kwargs):
		if not self.slug:
			self.slug = slugify(self.name)
		super().save(*args, **kwargs)


class Post(models.Model):
	category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name="posts")
	title = models.CharField(max_length=200)
	slug = models.SlugField(max_length=220, unique=True, blank=True)
	# status for the post: Q&A, question, experience, review
	STATUS_CHOICES = [
		("HOI_DAP", "Hỏi đáp"),
		("THAC_MAC", "Thắc mắc"),
		("KINH_NGHIEM", "Kinh nghiệm"),
		("DANH_GIA", "Đánh giá"),
	]
	status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="HOI_DAP")
	content = models.TextField()
	image = models.ImageField(upload_to='post_images/', blank=True, null=True)
	author_name = models.CharField(max_length=120)
	created_at = models.DateTimeField(auto_now_add=True)

	class Meta:
		ordering = ["-created_at"]

	def __str__(self) -> str:
		return self.title

	def save(self, *args, **kwargs):
		if not self.slug:
			base = slugify(self.title)
			slug = base
			idx = 1
			while Post.objects.filter(slug=slug).exists():
				idx += 1
				slug = f"{base}-{idx}"
			self.slug = slug
		super().save(*args, **kwargs)


class Comment(models.Model):
	post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name="comments")
	parent = models.ForeignKey('self', null=True, blank=True, on_delete=models.CASCADE, related_name='replies')
	name = models.CharField(max_length=120)
	body = models.TextField()
	created_at = models.DateTimeField(auto_now_add=True)

	class Meta:
		ordering = ["created_at"]

	def __str__(self) -> str:
		return f"Comment by {self.name}"


class Profile(models.Model):
	user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
	avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)

	def __str__(self):
		return f'Profile for {self.user.username}'


@receiver(post_save, sender=get_user_model())
def create_user_profile(sender, instance, created, **kwargs):
	if created:
		Profile.objects.create(user=instance)

