# predictor/views.py

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status , generics
from rest_framework.permissions import IsAuthenticated
from trends.models import Company
from .matcher import get_company_compatibility_scores
from .models import CompatibilityResult
from .serializers import CompatibilityRequestSerializer, CompatibilityResultSerializer


class CompatibilityPredictView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = CompatibilityRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user_skills = [s.lower().strip() for s in serializer.validated_data['skills']]
        employment_type = serializer.validated_data.get('employment_type') or None
        is_remote = serializer.validated_data.get('is_remote')

        results = get_company_compatibility_scores(user_skills, employment_type, is_remote)

        if not results:
            return Response([], status=status.HTTP_200_OK)

        top_results = results[:10]

        saved_results = []
        for company_id, company_name, score in top_results:
            company = Company.objects.get(id=company_id)
            result = CompatibilityResult.objects.create(
                user=request.user,
                company=company,
                score=score
            )
            saved_results.append(result)

        output = CompatibilityResultSerializer(saved_results, many=True).data
        return Response(output, status=status.HTTP_201_CREATED)

class CompatibilityHistoryView(generics.ListAPIView):
    serializer_class = CompatibilityResultSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CompatibilityResult.objects.filter(user=self.request.user).order_by('-created_at')