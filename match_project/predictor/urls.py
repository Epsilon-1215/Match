# predictor/urls.py

from django.urls import path
from .views import CompatibilityPredictView , CompatibilityHistoryView

urlpatterns = [
    path('predict/', CompatibilityPredictView.as_view(), name='compatibility-predict'),
    path('history/', CompatibilityHistoryView.as_view(), name='compatibility-history'),
]