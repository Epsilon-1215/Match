# trends/management/commands/cleanup_old_postings.py

from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from trends.models import JobPosting


class Command(BaseCommand):
    help = "Deletes job postings older than a given number of days (based on posted_date)."

    def add_arguments(self, parser):
        parser.add_argument('--days', type=int, default=30, help='Delete postings older than this many days')

    def handle(self, *args, **options):
        cutoff = timezone.now() - timedelta(days=options['days'])
        old_postings = JobPosting.objects.filter(posted_date__lt=cutoff)
        count = old_postings.count()
        old_postings.delete()
        self.stdout.write(self.style.SUCCESS(f"Deleted {count} postings older than {options['days']} days."))