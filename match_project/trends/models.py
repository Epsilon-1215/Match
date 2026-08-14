from django.db import models

class Company(models.Model):
    name = models.CharField(max_length=255)
    aggregated_skill_profile = models.TextField(blank=True, help_text="Built from its postings")
    industry = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return self.name

class Skill(models.Model):
    name = models.CharField(max_length=100, unique=True)
    category = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return f"{self.name} ({self.category})"

# trends/models.py

class JobPosting(models.Model):
    title = models.CharField(max_length=255)
    company_name = models.CharField(max_length=255)
    company = models.ForeignKey(Company, on_delete=models.SET_NULL, null=True, blank=True, related_name='job_postings')
    description = models.TextField()
    location = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=255, blank=True)
    state = models.CharField(max_length=255, blank=True)
    employment_type = models.CharField(max_length=50, blank=True)
    is_remote = models.BooleanField(null=True, blank=True)
    highlights = models.JSONField(default=dict, blank=True)
    salary_min = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    salary_max = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    source = models.CharField(max_length=100, default='JSearch')
    posted_date = models.DateTimeField(null=True, blank=True)
    skills_extracted = models.JSONField(default=list, blank=True)
    skills = models.ManyToManyField(Skill, blank=True, related_name='job_postings')
    apply_link = models.URLField(max_length=1000, blank=True)

    def __str__(self):
        return self.title
