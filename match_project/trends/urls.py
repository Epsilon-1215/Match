from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CompanyViewSet, SkillViewSet, JobPostingViewSet
from django.urls import path
from .views import TrendsSummaryView
from .views import JobPostingListView,SkillListView


router = DefaultRouter()
router.register(r'companies', CompanyViewSet)
router.register(r'skills', SkillViewSet)
router.register(r'jobs', JobPostingViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('summary/', TrendsSummaryView.as_view(), name='trends-summary'),
    path('postings/', JobPostingListView.as_view(), name='trends-postings'),
     path('skills/', SkillListView.as_view(), name='trends-skills'),

]
