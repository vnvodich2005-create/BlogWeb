from django.urls import path
from . import views

urlpatterns = [
    path("", views.home, name="home"),
     path("about", views.about, name="about"),
    path("c/<slug:slug>/", views.category_detail, name="category_detail"),
    path("p/<slug:slug>/", views.post_detail, name="post_detail"),
     path("p/<slug:slug>/edit/", views.post_edit, name="post_edit"),
     path("p/<slug:slug>/delete/", views.post_delete, name="post_delete"),
     path("comment/<int:id>/delete/", views.comment_delete, name="comment_delete"),
    path("accounts/register/", views.register, name="register"),
     path("accounts/profile/", views.edit_profile, name="edit_profile"),
    path("accounts/login/", 
         # use Django's built-in LoginView template expects registration/login.html or specify template_name
         __import__('django.contrib.auth.views', fromlist=['']).LoginView.as_view(template_name='registration/login.html'),
         name='login'),
    path("accounts/logout/", 
         __import__('django.contrib.auth.views', fromlist=['']).LogoutView.as_view(next_page='/'),
         name='logout'),
     path("api/gif_search", views.gif_search, name="gif_search"),
          path("api/upload_image/", views.upload_image, name="upload_image"),
]