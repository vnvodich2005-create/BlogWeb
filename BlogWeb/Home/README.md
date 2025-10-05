Voz-like home assets

Files added under `Home/static/Home/`:
- css/voz-styles.css  — styles to approximate a voz/forum-like layout
- js/voz-scripts.js   — small interaction script (demo only)

Usage
1. Ensure `django.contrib.staticfiles` is in INSTALLED_APPS (default).
2. In templates use `{% load static %}` and reference assets, for example:
   <link rel="stylesheet" href="{% static 'Home/css/voz-styles.css' %}">
3. During development `python manage.py runserver` will serve static files.
4. For production, collect static files with `python manage.py collectstatic` and serve them via your webserver.

Notes
- The JS file prevents normal navigation on post links for demo purposes; remove the `e.preventDefault()` line in production.
- Styles are intentionally minimal and can be expanded to match the exact voz look.
