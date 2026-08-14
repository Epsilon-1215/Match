# predictor/serializers.py

from rest_framework import serializers
from .models import CompatibilityResult

class CompatibilityRequestSerializer(serializers.Serializer):
    skills = serializers.ListField(child=serializers.CharField(max_length=100), allow_empty=False)
    employment_type = serializers.CharField(max_length=50, required=False, allow_blank=True)
    is_remote = serializers.BooleanField(required=False, allow_null=True)

class CompatibilityResultSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(source='company.name', read_only=True)

    class Meta:
        model = CompatibilityResult
        fields = ['id', 'company', 'company_name', 'score', 'created_at']