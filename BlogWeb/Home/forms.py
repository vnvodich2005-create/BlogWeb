from django import forms
from .models import Post, Comment, Category
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth import get_user_model


class RegisterForm(UserCreationForm):
    class Meta:
        model = get_user_model()
        fields = ("username", "password1", "password2")

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Vietnamese labels and placeholders
        self.fields['username'].label = 'Tên đăng nhập'
        self.fields['username'].widget.attrs.update({'class': 'input', 'placeholder': 'Tên đăng nhập'})

        self.fields['password1'].label = 'Mật khẩu'
        # short help text in Vietnamese
        self.fields['password1'].help_text = 'Mật khẩu nên dài ít nhất 8 ký tự.'
        self.fields['password1'].widget.attrs.update({'class': 'input', 'placeholder': 'Mật khẩu'})

        self.fields['password2'].label = 'Xác nhận mật khẩu'
        self.fields['password2'].widget.attrs.update({'class': 'input', 'placeholder': 'Xác nhận mật khẩu'})

class PostCreateForm(forms.ModelForm):
    class Meta:
        model = Post
        fields = ["category", "title", "content", "image", "status"]
        widgets = {
            "category": forms.Select(attrs={"class": "input"}),
            "title": forms.TextInput(attrs={"class": "input", "placeholder": "Tiêu đề bài viết"}),
            "content": forms.Textarea(attrs={"class": "textarea", "rows": 5, "placeholder": "Viết nội dung ở đây..."}),
            "image": forms.ClearableFileInput(attrs={"class": "input"}),
            "status": forms.Select(attrs={"class": "input"}),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Vietnamese labels
        self.fields['category'].label = 'Danh mục'
        self.fields['title'].label = 'Tiêu đề'
        self.fields['content'].label = 'Nội dung'
        self.fields['image'].label = 'Ảnh thumbnail (hiển thị trên trang chủ)'
        self.fields['status'].label = 'Loại / Trạng thái'

class CommentForm(forms.ModelForm):
    class Meta:
        model = Comment
        fields = ["body"]
        widgets = {
            "body": forms.Textarea(attrs={"class": "textarea", "rows": 3}),
        }


class ProfileForm(forms.ModelForm):
    class Meta:
        from .models import Profile
        model = Profile
        fields = ['avatar']
        widgets = {
            'avatar': forms.ClearableFileInput(attrs={'class': 'form-control'})
        }
