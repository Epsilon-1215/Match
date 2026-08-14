from rest_framework import viewsets,generics
from .models import Company, Skill, JobPosting
from .serializers import CompanySerializer, SkillSerializer, JobPostingSerializer, SkillNameSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from .analytics import (get_top_skills,get_salary_ranges_by_skill,get_top_companies,get_postings_over_time,get_remote_vs_onsite,get_employment_type_breakdown,)
from .analytics import get_top_cities

class CompanyViewSet(viewsets.ModelViewSet):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer

class SkillViewSet(viewsets.ModelViewSet):
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer

# trends/views.py

class SkillListView(generics.ListAPIView):
    queryset = Skill.objects.all().order_by('name')
    serializer_class = SkillNameSerializer

class JobPostingViewSet(viewsets.ModelViewSet):
    queryset = JobPosting.objects.all()
    serializer_class = JobPostingSerializer

# trends/views.py

class JobPostingListView(generics.ListAPIView):
    serializer_class = JobPostingSerializer

    def get_queryset(self):
        queryset = JobPosting.objects.all().order_by('-posted_date')
        company_id = self.request.query_params.get('company')
        if company_id:
            queryset = queryset.filter(company_id=company_id)
        return queryset


class TrendsSummaryView(APIView):
    def get(self, request):
        return Response({
            "top_skills": get_top_skills(),
            "salary_by_skill": get_salary_ranges_by_skill(),
            "top_companies": get_top_companies(),
            "postings_over_time": get_postings_over_time(),
            "remote_vs_onsite": get_remote_vs_onsite(),
            "employment_type_breakdown": get_employment_type_breakdown(),
            "top_cities": get_top_cities(),
        })