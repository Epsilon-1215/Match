# trends/management/commands/ingest_jobs.py
import requests
from datetime import datetime
from django.core.management.base import BaseCommand
from django.conf import settings
from trends.models import JobPosting, Company, Skill
from core.utils import extract_skills_from_text, clean_text, normalize_salary
class Command(BaseCommand):
    help = "Fetches job postings from the JSearch API and stores them in the database."

    def add_arguments(self, parser):
        parser.add_argument('--query', type=str, default='software developer')
        parser.add_argument('--pages', type=int, default=1)

    def handle(self, *args, **options):
        query = options['query']
        num_pages = options['pages']

        url = "https://jsearch.p.rapidapi.com/search-v2"
        headers = {
            "X-RapidAPI-Key": settings.JSEARCH_API_KEY,
            "X-RapidAPI-Host": "jsearch.p.rapidapi.com"
        }
        params = {
            "query": query,
            "page": "1",
            "num_pages": str(num_pages),
            "country": "in",
            "date_posted": "all"
        }

        self.stdout.write(f"Fetching postings for query: '{query}'...")

        try:
            response = requests.get(url, headers=headers, params=params, timeout=30)
            response.raise_for_status()
        except requests.exceptions.Timeout:
            self.stderr.write(self.style.ERROR("Request timed out — try again."))
            return
        except requests.RequestException as e:
            self.stderr.write(self.style.ERROR(f"API request failed: {e}"))
            return

        data = response.json()
        postings = data.get("data", {}).get("jobs", [])

        created_count = 0
        skipped_count = 0

        for job in postings:
            title = job.get("job_title", "")
            company_name = job.get("employer_name", "Unknown")
            description = job.get("job_description", "") or ""
            location = job.get("job_country") or ""
            city = job.get("job_city") or ""
            state = job.get("job_state") or ""
            employment_type = job.get("job_employment_type") or ""
            is_remote = job.get("job_is_remote")
            highlights = job.get("job_highlights") or {}
            apply_link = job.get("job_apply_link") or ""

            # Parse posted date — JSearch returns ISO 8601 UTC string
            posted_date = None
            raw_date = job.get("job_posted_at_datetime_utc")
            if raw_date:
                try:
                    posted_date = datetime.fromisoformat(raw_date.replace("Z", "+00:00"))
                except (ValueError, AttributeError):
                    posted_date = None

            if not title or not description:
                skipped_count += 1
                continue

            # No external_id field on the model, so dedupe on title + company_name
            # as a practical stand-in. Not bulletproof (two different postings
            # could share a title+company), but good enough until a proper
            # unique field is added.
            if JobPosting.objects.filter(title=title, company_name=company_name).exists():
                skipped_count += 1
                continue

            salary_min, salary_max = normalize_salary(
                job.get("job_min_salary"),
                job.get("job_max_salary")
            )

            skills_found = extract_skills_from_text(description)
            
            company, _ = Company.objects.get_or_create(name=company_name)

            posting = JobPosting.objects.create(
                title=title,
                company_name=company_name,
                company=company,
                description=clean_text(description),
                location=location,
                city=city,
                state=state,
                employment_type=employment_type,
                is_remote=is_remote,
                highlights=highlights,
                salary_min=salary_min,
                salary_max=salary_max,
                source="JSearch",
                skills_extracted=skills_found,
                posted_date=posted_date,
                apply_link=apply_link,
            )

            # Ensure each extracted skill exists in the Skill table too,
            # so Module 3 can build company profiles from real Skill rows.
            skill_objs = [Skill.objects.get_or_create(name=s)[0] for s in skills_found]
            posting.skills.set(skill_objs)
            created_count += 1

        self.stdout.write(self.style.SUCCESS(
            f"Done. Created: {created_count}, Skipped: {skipped_count}"
        ))