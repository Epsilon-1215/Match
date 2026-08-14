from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Resume

admin.site.register(User, UserAdmin)

@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'uploaded_at', 'ats_score')
    list_filter = ('uploaded_at',)
    search_fields = ('user__username', 'parsed_text')
