# trends/management/commands/backfill_skills.py

from django.core.management.base import BaseCommand
from trends.models import JobPosting, Skill


class Command(BaseCommand):
    help = "Backfills the JobPosting.skills M2M field from existing skills_extracted JSON lists."

    def handle(self, *args, **options):
        postings = JobPosting.objects.all()
        updated_count = 0

        for posting in postings:
            skill_names = posting.skills_extracted or []
            if not skill_names:
                continue

            skill_objs = []
            for name in skill_names:
                skill_obj, _ = Skill.objects.get_or_create(name=name)
                skill_objs.append(skill_obj)

            posting.skills.set(skill_objs)
            updated_count += 1

        self.stdout.write(self.style.SUCCESS(
            f"Backfilled {updated_count} postings with skill relationships."
        ))