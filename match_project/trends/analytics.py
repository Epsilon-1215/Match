# trends/analytics.py

from collections import Counter
from django.db.models import Avg, Count
from .models import JobPosting, Company, Skill


def get_top_skills(limit=15):
    """
    Most in-demand skills across all postings, by frequency.
    Uses the real M2M relationship now that it's backfilled.
    """
    skill_counts = (
        Skill.objects.annotate(posting_count=Count('job_postings'))
        .filter(posting_count__gt=0)
        .order_by('-posting_count')[:limit]
    )
    return [{"skill": s.name, "count": s.posting_count} for s in skill_counts]


def get_salary_ranges_by_skill(limit=10):
    """
    Average salary range for postings mentioning each top skill.
    """
    results = []
    top_skills = Skill.objects.annotate(posting_count=Count('job_postings')).filter(posting_count__gt=0).order_by('-posting_count')[:limit]

    for skill in top_skills:
        postings = JobPosting.objects.filter(skills=skill).exclude(salary_min__isnull=True)
        if postings.exists():
            avg_min = postings.aggregate(avg=Avg('salary_min'))['avg']
            avg_max = postings.aggregate(avg=Avg('salary_max'))['avg']
            results.append({
                "skill": skill.name,
                "avg_salary_min": round(avg_min, 2) if avg_min else None,
                "avg_salary_max": round(avg_max, 2) if avg_max else None,
                "sample_size": postings.count()
            })
    return results


def get_top_companies(limit=10):
    """
    Companies with the most postings in the dataset.
    """
    companies = (
        Company.objects.annotate(posting_count=Count('job_postings'))
        .filter(posting_count__gt=0)
        .order_by('-posting_count')[:limit]
    )
    return [{"company": c.name, "posting_count": c.posting_count} for c in companies]


def get_postings_over_time():
    """
    Count of postings by posted_date (day-level), for a trend line.
    Skips postings with no date.
    """
    postings = JobPosting.objects.exclude(posted_date__isnull=True).values_list('posted_date', flat=True)
    date_counts = Counter(p.date().isoformat() for p in postings)
    return [{"date": date, "count": count} for date, count in sorted(date_counts.items())]

def get_remote_vs_onsite():
    """
    Breakdown of remote vs onsite postings. Unknown count shown separately
    for transparency, but excluded from the remote/onsite ratio itself.
    """
    remote_count = JobPosting.objects.filter(is_remote=True).count()
    onsite_count = JobPosting.objects.filter(is_remote=False).count()
    unknown_count = JobPosting.objects.filter(is_remote__isnull=True).count()
    known_total = remote_count + onsite_count

    return {
        "remote": remote_count,
        "onsite": onsite_count,
        "unknown": unknown_count,
        "remote_percent": round((remote_count / known_total) * 100, 1) if known_total else None,
        "onsite_percent": round((onsite_count / known_total) * 100, 1) if known_total else None,
    }


def get_employment_type_breakdown():
    """
    Count of postings by employment type (Full-time, Contract, etc.).
    """
    from collections import Counter
    from .models import JobPosting

    types = JobPosting.objects.exclude(employment_type='').values_list('employment_type', flat=True)
    type_counts = Counter(types)
    return [{"type": t, "count": c} for t, c in type_counts.most_common()]


def get_top_cities(limit=10):
    """
    Most common hiring cities, excluding blanks.
    """
    cities = JobPosting.objects.exclude(city='').values_list('city', flat=True)
    city_counts = Counter(cities)
    return [{"city": c, "count": n} for c, n in city_counts.most_common(limit)]