from django.contrib import admin
from .models import CompatibilityResult

@admin.register(CompatibilityResult)
class CompatibilityResultAdmin(admin.ModelAdmin):
    list_display = ('user', 'company', 'score', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('user__username', 'company__name')
