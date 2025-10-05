from django import template
from django.contrib.auth import get_user_model
from django.utils import timezone
from django.utils.html import escape
from django.utils.safestring import mark_safe
import re

register = template.Library()


@register.filter
def user_by_username(username):
    """Return user object for a username or None."""
    try:
        return get_user_model().objects.filter(username=username).first()
    except Exception:
        return None


@register.filter
def is_recent(dt, hours=24):
    """Return True if datetime dt is within the last `hours` hours."""
    try:
        if not dt:
            return False
        now = timezone.now()
        delta = now - dt
        return delta.total_seconds() <= int(hours) * 3600
    except Exception:
        return False


@register.filter
def has_gif(text: str) -> bool:
    """Return True if the given text contains a GIF link (simple heuristic)."""
    try:
        if not text:
            return False
        # Detect typical .gif URLs
        if re.search(r"(?i)\bhttps?://\S+\.gif(?:\?\S*)?\b", text):
            return True
        # Heuristic for common GIF platforms (links may redirect to a gif)
        if re.search(r"(?i)\b(giphy\.com|tenor\.com)\b", text):
            return True
        return False
    except Exception:
        return False


@register.filter
def has_emoji(text: str) -> bool:
    """Return True if the given text contains common Emoji code points."""
    try:
        if not text:
            return False
        # Basic emoji ranges (not exhaustive but covers common cases)
        emoji_re = re.compile(
            r"[\U0001F600-\U0001F64F\U0001F300-\U0001F5FF\U0001F680-\U0001F6FF\U0001F1E0-\U0001F1FF\u2600-\u26FF\u2700-\u27BF\U0001F900-\U0001F9FF]",
            flags=re.UNICODE,
        )
        return bool(emoji_re.search(text))
    except Exception:
        return False


@register.filter(is_safe=True)
def render_content(text: str):
    """
    Render plain text content to safe HTML:
    - Escape HTML
    - Auto-embed .gif URLs as <img>
    - Linkify other URLs as <a>
    - Convert lines starting with '> ' into voz-like quote blocks
    - Preserve line breaks with <br/>
    """
    try:
        if not text:
            return ""
        # Escape first
        s = escape(text)

        # Regex for URLs
        url_re = re.compile(r"(?i)\bhttps?://\S+")

        def replace_url(m):
            url = m.group(0)
            # A bit of cleanup for trailing punctuation
            trimmed = url.rstrip(').,;!?:')
            tail = url[len(trimmed):]
            if re.search(r"(?i)\.gif(?:\?\S*)?$", trimmed) or re.search(r"(?i)\b(giphy\.com|tenor\.com)\b", trimmed):
                return f'<img src="{trimmed}" alt="gif" class="inline-media" loading="lazy" />' + tail
            return f'<a href="{trimmed}" target="_blank" rel="nofollow noopener">{trimmed}</a>' + tail

        s = url_re.sub(replace_url, s)

        # Convert quote blocks (lines starting with '> ') into voz-like blockquote
        # Since we've escaped, '>' becomes '&gt;'. We'll find blocks of lines starting with '&gt;'.
        def quote_repl(match):
            block = match.group(0)
            # Split lines, strip leading '&gt; ' or '&gt;'
            lines = [re.sub(r'^&gt;\s?', '', ln) for ln in block.strip().split('\n')]
            header = ''
            body_lines = lines
            # If first line looks like "username viết:" or "xxx đã viết:", treat as header
            if lines:
                m = re.match(r'(.{1,64}?)(?:\s*(?:viết|đã viết)\s*:\s*)$', lines[0], flags=re.IGNORECASE)
                if m:
                    header = m.group(1)
                    body_lines = lines[1:]
            body_html = '<br/>'.join(body_lines) if body_lines else ''
            header_html = f'<div class="voz-quote__header">{header} đã viết:</div>' if header else ''
            return f'<blockquote class="voz-quote">{header_html}<div class="voz-quote__body">{body_html}</div></blockquote>'

        # Replace multi-line quote blocks
        s = re.sub(r'(?m)(?:^&gt;\s?.*(?:\n|$))+', quote_repl, s)

        # Preserve newlines (for remaining text)
        s = s.replace("\n", "<br/>")
        return mark_safe(s)
    except Exception:
        # Fallback to escaped text with line breaks
        try:
            return mark_safe(escape(text).replace("\n", "<br/>"))
        except Exception:
            return ""


@register.filter
def status_label(status_code: str) -> str:
    """Return a Vietnamese readable label for a post status code."""
    mapping = {
        "HOI_DAP": "Hỏi đáp",
        "THAC_MAC": "Thắc mắc",
        "KINH_NGHIEM": "Kinh nghiệm",
        "DANH_GIA": "Đánh giá",
    }
    try:
        return mapping.get(status_code, status_code or "")
    except Exception:
        return status_code or ""


@register.filter
def status_badge_class(status_code: str) -> str:
    """Map status to a Bootstrap badge color class."""
    mapping = {
        "HOI_DAP": "badge bg-primary",
        "THAC_MAC": "badge bg-warning text-dark",
        "KINH_NGHIEM": "badge bg-success",
        "DANH_GIA": "badge bg-info text-dark",
    }
    try:
        return mapping.get(status_code, "badge bg-secondary")
    except Exception:
        return "badge bg-secondary"


@register.filter
def get_item(mapping, key):
    """Return mapping[key] supporting int or str keys; returns None if missing."""
    try:
        if mapping is None:
            return None
        # try integer key first
        try:
            k = int(key)
        except Exception:
            k = key
        return mapping.get(k) if hasattr(mapping, 'get') else None
    except Exception:
        return None
