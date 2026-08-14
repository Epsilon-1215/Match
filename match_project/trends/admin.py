from django.contrib import admin
from .models import Company, Skill, JobPosting

@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = ('name', 'industry')
    search_fields = ('name', 'industry')

@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ('name', 'category')
    list_filter = ('category',)
    search_fields = ('name',)

@admin.register(JobPosting)
class JobPostingAdmin(admin.ModelAdmin):
    list_display = ('title', 'company_name', 'location', 'employment_type', 'is_remote', 'posted_date')
    list_filter = ('source', 'posted_date', 'employment_type', 'is_remote')
    search_fields = ('title', 'company_name', 'description')
