from rest_framework import serializers
from .models import Company, Skill, JobPosting

class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = '__all__'

class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = '__all__'


class SkillNameSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ['id', 'name']

class JobPostingSerializer(serializers.ModelSerializer):
    skills = serializers.SerializerMethodField()

    class Meta:
        model = JobPosting
        fields = [
            'id', 'title', 'company_name', 'location', 'city', 'state',
            'employment_type', 'is_remote', 'posted_date', 'apply_link', 'skills'
        ]

    def get_skills(self, obj):
        return [s.name for s in obj.skills.all()]
