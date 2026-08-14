from django.urls import path
from .views import ATSAnalyzeView

urlpatterns = [
    path('analyze/', ATSAnalyzeView.as_view(), name='ats_analyze'),
]
