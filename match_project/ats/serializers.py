from rest_framework import serializers
from accounts.models import Resume

class ResumeUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resume
        fields = ['id', 'file', 'uploaded_at', 'ats_score', 'ats_feedback']
        read_only_fields = ['ats_score', 'ats_feedback', 'uploaded_at']