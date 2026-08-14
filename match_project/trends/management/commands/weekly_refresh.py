# trends/management/commands/weekly_refresh.py

from django.core.management import call_command
from django.core.management.base import BaseCommand

QUERIES = [
    "python developer in india",
    "react developer in india",
    "data analyst in india",
    "django developer in india",
    "machine learning engineer in india",
    "full stack developer in india",
    "devops engineer in india",
    "remote python developer india",
    "contract software developer india",
    "internship developer india",
]

class Command(BaseCommand):
    help = "Runs a full weekly refresh: ingest fresh postings, then purge old ones."

    def handle(self, *args, **options):
        for query in QUERIES:
            self.stdout.write(f"Ingesting: {query}")
            call_command('ingest_jobs', query=query, pages=1)

        self.stdout.write("Cleaning up old postings...")
        call_command('cleanup_old_postings', days=30)

        self.stdout.write(self.style.SUCCESS("Weekly refresh complete."))