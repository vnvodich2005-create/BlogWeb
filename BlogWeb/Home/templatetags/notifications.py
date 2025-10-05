from django import template

register = template.Library()


@register.inclusion_tag('Home/_notifications_dropdown.html', takes_context=True)
def notifications_dropdown(context, limit=6):
    """Return recent notifications for current user.

    Includes:
    - New comments on posts authored by the user (excluding their own comments)
    - Any comments that mention the user with a simple `@username` match

    Imports models lazily and wraps errors to avoid breaking template tag loading.
    """
    request = context.get('request')
    user = getattr(request, 'user', None)
    if not user or not user.is_authenticated:
        return {'notifications': []}

    try:
        # import lazily to avoid import-time issues
        from Home.models import Post, Comment

        # posts authored by this user
        post_ids = Post.objects.filter(author_name=user.username).values_list('id', flat=True)
        on_my_posts = Comment.objects.filter(post_id__in=post_ids).exclude(name=user.username)

        # mentions of @username anywhere (simple icontains)
        at = '@' + user.username
        mentions = Comment.objects.filter(body__icontains=at).exclude(name=user.username)

        comments = (
            on_my_posts.select_related('post') | mentions.select_related('post')
        ).order_by('-created_at')[:limit]

        return {'notifications': comments, 'request': request}
    except Exception:
        # If anything goes wrong, fail gracefully and return empty notifications
        return {'notifications': [], 'request': request}


@register.simple_tag(takes_context=True)
def notifications_count(context):
    """Return number of recent notifications for current user (comments on posts + @mentions)."""
    request = context.get('request')
    user = getattr(request, 'user', None)
    if not user or not user.is_authenticated:
        return 0
    try:
        from Home.models import Post, Comment
        post_ids = Post.objects.filter(author_name=user.username).values_list('id', flat=True)
        on_my_posts = Comment.objects.filter(post_id__in=post_ids).exclude(name=user.username)
        at = '@' + user.username
        mentions = Comment.objects.filter(body__icontains=at).exclude(name=user.username)
        return (on_my_posts | mentions).count()
    except Exception:
        return 0
