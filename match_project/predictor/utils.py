# predictor/utils.py

from trends.models import Company

# predictor/utils.py — updated

def build_company_skill_documents(employment_type=None, is_remote=None):
    companies = Company.objects.prefetch_related('job_postings__skills').all()
    company_docs = {}

    for company in companies:
        postings = company.job_postings.all()
        if employment_type:
            postings = postings.filter(employment_type=employment_type)
        if is_remote is not None:
            postings = postings.filter(is_remote=is_remote)

        all_skill_names = []
        for posting in postings:
            all_skill_names.extend([s.name for s in posting.skills.all()])

        if all_skill_names:
            company_docs[company.id] = " ".join(all_skill_names)

    return company_docs