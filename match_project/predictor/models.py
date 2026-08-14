from django.db import models
from django.conf import settings
from trends.models import Company

class CompatibilityResult(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='compatibilities')
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='compatibilities')
    score = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.company.name} ({self.score})"
