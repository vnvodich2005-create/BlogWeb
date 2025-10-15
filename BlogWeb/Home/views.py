from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.contrib.auth import login as auth_login
from django.contrib.auth.forms import UserCreationForm
from django.http import HttpResponseForbidden

from .forms import CommentForm, PostCreateForm, RegisterForm
from .models import Category, Post, Comment
from django.db.models import Count, Q
from .forms import ProfileForm
from .models import Profile
from django.contrib.auth.forms import PasswordChangeForm
from django.contrib.auth import update_session_auth_hash
from django.http import JsonResponse
from django.conf import settings
from urllib.parse import urlencode
from urllib.request import urlopen, Request
import json
from django.views.decorators.http import require_POST
from django.core.files.storage import default_storage
from django.utils.crypto import get_random_string
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt


def home(request):
    # Show list of categories + recent posts for sidebar
    categories = Category.objects.all()
    recent_posts = Post.objects.select_related("category").order_by("-created_at")[:5]
    # Top commented posts site-wide
    top_commented = (
        Post.objects.annotate(num_comments=Count('comments')).order_by('-num_comments', '-created_at')[:6]
    )

    # Enhanced search support via ?q=...
    q = request.GET.get('q', '').strip()
    search_type = request.GET.get('type', '').strip()
    search_results = None
    
    if q:
        # Base query with search terms
        search_results = Post.objects.filter(
            Q(title__icontains=q) | 
            Q(content__icontains=q) |
            Q(author_name__icontains=q) |
            Q(category__name__icontains=q)
        ).select_related('category').annotate(num_comments=Count('comments'))
        
        # Apply sorting based on search type
        if search_type == 'recent':
            search_results = search_results.order_by('-created_at')
        elif search_type == 'popular':
            search_results = search_results.order_by('-created_at')  # Could add view count later
        elif search_type == 'discussed':
            search_results = search_results.order_by('-num_comments', '-created_at')
        else:
            # Default: relevance-based (title matches first, then content)
            search_results = search_results.extra(
                select={
                    'title_match': "CASE WHEN UPPER(title) LIKE UPPER(%s) THEN 1 ELSE 0 END",
                },
                select_params=[f'%{q}%']
            ).order_by('-title_match', '-created_at')
    # For each category, grab up to 5 most recent posts (used elsewhere if needed)
    recent_by_category = {}
    for c in categories:
        recent = (
            Post.objects.filter(category=c)
            .select_related('category')
            .annotate(num_comments=Count('comments'))
            .order_by('-created_at')[:5]
        )
        recent_by_category[c.id] = list(recent)

    # Direct posting from home (admin only)
    form = None
    if request.method == 'POST':
        if not request.user.is_authenticated:
            return redirect(f"/accounts/login/?next=/")
        if not (request.user.is_staff or request.user.is_superuser):
            return HttpResponseForbidden("Chỉ quản trị viên mới được đăng bài.")
        form = PostCreateForm(request.POST, request.FILES)
        if form.is_valid():
            post = form.save(commit=False)
            post.author_name = request.user.username
            post.save()
            return redirect('post_detail', slug=post.slug)
    else:
        if request.user.is_authenticated and (request.user.is_staff or request.user.is_superuser):
            form = PostCreateForm()

    return render(
        request,
        "Home/HomeBlog.html",
        {"categories": categories, "recent_posts": recent_posts, "recent_by_category": recent_by_category, "search_results": search_results, "q": q, "top_commented": top_commented, "form": form},
    )


def about(request):
    """Simple About page with modern hero and sections."""
    return render(request, "Home/about.html", {})


def category_detail(request, slug: str):
    category = get_object_or_404(Category, slug=slug)
    posts = category.posts.all()
    # recent posts in this category for sidebar
    recent_posts = (
        Post.objects.filter(category=category).select_related('category').annotate(num_comments=Count('comments')).order_by('-created_at')[:6]
    )
    # Most commented posts in this category
    top_commented = (
        Post.objects.filter(category=category)
        .annotate(num_comments=Count('comments'))
        .order_by('-num_comments', '-created_at')[:6]
    )
    if request.method == "POST":
        # Only admins (staff) can create posts
        if not request.user.is_authenticated:
            return redirect(f"/accounts/login/?next=/c/{category.slug}/")
        if not (request.user.is_staff or request.user.is_superuser):
            return HttpResponseForbidden("Chỉ quản trị viên mới được đăng bài.")
        form = PostCreateForm(request.POST, request.FILES)
        if form.is_valid():
            post = form.save(commit=False)
            post.author_name = request.user.username
            # image field is handled by the form instance on save(commit=False)
            post.save()
            return redirect("post_detail", slug=post.slug)
    else:
        # Only admins can see the composer
        form = None
        if request.user.is_authenticated and (request.user.is_staff or request.user.is_superuser):
            form = PostCreateForm(initial={"category": category.id})
    return render(
        request,
        "Home/category_detail.html",
        {"category": category, "posts": posts, "form": form, "top_commented": top_commented, "recent_posts": recent_posts},
    )


def register(request):
    if request.method == "POST":
        form = RegisterForm(request.POST)
        if form.is_valid():
            user = form.save()
            auth_login(request, user)
            return redirect("home")
    else:
        form = RegisterForm()
    return render(request, "registration/register.html", {"form": form})


def post_detail(request, slug: str):
    post = get_object_or_404(Post, slug=slug)
    # show only top-level comments here; replies are accessed via related name
    comments = post.comments.filter(parent__isnull=True)
    if request.method == "POST":
        # Only authenticated users can comment
        if not request.user.is_authenticated:
            return redirect(f"/accounts/login/?next=/p/{post.slug}/")
        cform = CommentForm(request.POST)
        if cform.is_valid():
            comment = cform.save(commit=False)
            comment.post = post
            # use logged-in username as comment author
            comment.name = request.user.username
            # handle replies
            parent_id = request.POST.get('parent_id')
            if parent_id:
                parent = post.comments.filter(id=parent_id).first()
                if parent:
                    comment.parent = parent
            comment.save()
            return redirect("post_detail", slug=post.slug)
    else:
        cform = CommentForm()
    return render(
        request,
        "Home/post_detail.html",
        {"post": post, "comments": comments, "form": cform},
    )


def post_edit(request, slug: str):
    post = get_object_or_404(Post, slug=slug)
    if not request.user.is_authenticated:
        return redirect(f"/accounts/login/?next=/p/{post.slug}/edit/")
    # kiểm tra quyền: so sánh username
    if request.user.username != post.author_name:
        return HttpResponseForbidden("Bạn không có quyền sửa bài này.")
    if request.method == "POST":
        form = PostCreateForm(request.POST, request.FILES, instance=post)
        if form.is_valid():
            edited = form.save(commit=False)
            # giữ nguyên author_name và category
            edited.author_name = post.author_name
            edited.save()
            return redirect("post_detail", slug=edited.slug)
    else:
        form = PostCreateForm(instance=post)
    return render(request, "Home/post_edit.html", {"form": form, "post": post})


def post_delete(request, slug: str):
    post = get_object_or_404(Post, slug=slug)
    if not request.user.is_authenticated:
        return redirect(f"/accounts/login/?next=/p/{post.slug}/delete/")
    if request.user.username != post.author_name:
        return HttpResponseForbidden("Bạn không có quyền xóa bài này.")
    if request.method == "POST":
        cat_slug = post.category.slug
        post.delete()
        return redirect("category_detail", slug=cat_slug)
    return render(request, "Home/post_delete_confirm.html", {"post": post})


def comment_delete(request, id: int):
    comment = get_object_or_404(Comment, id=id)
    post = comment.post
    if not request.user.is_authenticated:
        return redirect(f"/accounts/login/?next=/p/{post.slug}/")
    # quyền: tác giả bài hoặc chủ comment
    if request.user.username != post.author_name and request.user.username != comment.name:
        return HttpResponseForbidden("Bạn không có quyền xóa bình luận này.")
    if request.method == "POST":
        comment.delete()
        return redirect("post_detail", slug=post.slug)
    return render(request, "Home/comment_delete_confirm.html", {"post": post, "comment": comment})


def edit_profile(request):
    if not request.user.is_authenticated:
        return redirect(f"/accounts/login/?next=/accounts/profile/")
    profile = getattr(request.user, 'profile', None)
    user_posts = Post.objects.filter(author_name=request.user.username)
    password_form = PasswordChangeForm(request.user)
    # add bootstrap classes to password fields for nicer appearance
    for f in ['old_password', 'new_password1', 'new_password2']:
        if f in password_form.fields:
            password_form.fields[f].widget.attrs.update({'class': 'form-control'})

    if request.method == 'POST':
        # Distinguish which form was submitted by the submit button name
        if 'change_password' in request.POST:
            password_form = PasswordChangeForm(request.user, request.POST)
            if password_form.is_valid():
                user = password_form.save()
                update_session_auth_hash(request, user)  # keep user logged in
                return redirect('edit_profile')
        else:
            form = ProfileForm(request.POST, request.FILES, instance=profile)
            if form.is_valid():
                prof = form.save(commit=False)
                # if profile didn't exist, make sure to attach current user
                if not prof.user_id:
                    prof.user = request.user
                prof.save()
                return redirect('edit_profile')
    else:
        form = ProfileForm(instance=profile)

    return render(request, 'Home/edit_profile.html', {'form': form, 'password_form': password_form, 'user_posts': user_posts})


def gif_search(request):
    """Proxy search to Tenor or Giphy to avoid exposing API keys to the client."""
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    q = request.GET.get('q', '').strip()
    limit = int(request.GET.get('limit', '20'))
    provider = (getattr(settings, 'GIF_PROVIDER', 'tenor') or 'tenor').lower()

    try:
        items = []
        if provider == 'giphy':
            api_key = getattr(settings, 'GIPHY_API_KEY', '')
            if not api_key:
                return JsonResponse({'error': 'Missing GIPHY_API_KEY'}, status=400)
            params = {
                'api_key': api_key,
                'q': q or 'meme',
                'limit': limit,
                'rating': 'g'
            }
            url = 'https://api.giphy.com/v1/gifs/search?' + urlencode(params)
            req = Request(url, headers={'User-Agent': 'gif-proxy/1.0'})
            with urlopen(req, timeout=8) as resp:
                data = json.loads(resp.read().decode('utf-8'))
            for it in data.get('data', []):
                images = it.get('images', {})
                downsized = images.get('downsized', {}) or images.get('original', {})
                url_gif = downsized.get('url')
                thumb = (images.get('fixed_height_small_still') or {}).get('url') or (images.get('preview_gif') or {}).get('url') or url_gif
                if url_gif:
                    items.append({'url': url_gif, 'thumb': thumb})
        else:
            # tenor default
            api_key = getattr(settings, 'TENOR_API_KEY', '')
            if not api_key:
                return JsonResponse({'error': 'Missing TENOR_API_KEY'}, status=400)
            params = {
                'q': q or 'meme',
                'key': api_key,
                'limit': limit,
                'media_filter': 'gif,tinygif',
                'contentfilter': 'high'
            }
            url = 'https://tenor.googleapis.com/v2/search?' + urlencode(params)
            req = Request(url, headers={'User-Agent': 'gif-proxy/1.0'})
            with urlopen(req, timeout=8) as resp:
                data = json.loads(resp.read().decode('utf-8'))
            for it in data.get('results', []):
                media = it.get('media_formats', {})
                url_gif = (media.get('gif') or {}).get('url') or (media.get('tinygif') or {}).get('url')
                thumb = (media.get('tinygif') or {}).get('url') or url_gif
                if url_gif:
                    items.append({'url': url_gif, 'thumb': thumb})
        return JsonResponse({'items': items, 'provider': provider})
    except Exception as e:
        return JsonResponse({'error': 'search_failed', 'detail': str(e)}, status=500)


@require_POST
def upload_image(request):
    """AJAX endpoint to accept uploaded image files and return a URL.

    Expects multipart POST with file field named 'file'. Returns JSON: {url: <media url>}.
    """
    # basic permission: allow authenticated users or not (we allow anonymous here)
    f = request.FILES.get('file')
    if not f:
        return JsonResponse({'error': 'no_file'}, status=400)
    # create safe filename
    ext = f.name.split('.')[-1] if '.' in f.name else ''
    name = get_random_string(16)
    filename = f'post_images/{name}.{ext}' if ext else f'post_images/{name}'
    try:
        path = default_storage.save(filename, f)
        url = default_storage.url(path)
        # Build absolute URL
        abs_url = request.build_absolute_uri(url)
        return JsonResponse({'url': abs_url})
    except Exception as e:
        return JsonResponse({'error': 'upload_failed', 'detail': str(e)}, status=500)
