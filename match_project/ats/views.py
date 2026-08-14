from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from accounts.models import Resume
from .serializers import ResumeUploadSerializer
from .utils import extract_text_from_resume
from .scoring import score_resume


class ATSAnalyzeView(APIView):
    parser_classes = [MultiPartParser]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ResumeUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        resume = serializer.save(user=request.user)

        text, extraction_ok = extract_text_from_resume(resume.file)
        resume.parsed_text = text

        score, feedback = score_resume(text, extraction_ok)
        resume.ats_score = score
        resume.ats_feedback = feedback

        resume.save()
        return Response(ResumeUploadSerializer(resume).data, status=status.HTTP_201_CREATED)