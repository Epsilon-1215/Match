# predictor/matcher.py

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from trends.models import Company
from .utils import build_company_skill_documents


# predictor/matcher.py — updated

def get_company_compatibility_scores(user_skills, employment_type=None, is_remote=None):

    
    company_docs = build_company_skill_documents(employment_type, is_remote)


    if not company_docs:
        return []

    company_ids = list(company_docs.keys())
    documents = list(company_docs.values())

    # Append the user's skills as one more "document" so it shares
    # the same TF-IDF vocabulary as the companies.
    user_doc = " ".join(user_skills)
    all_documents = documents + [user_doc]

    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform(all_documents)

    # Last row is the user vector; compare it against all company rows.
    user_vector = tfidf_matrix[-1]
    company_vectors = tfidf_matrix[:-1]

    similarities = cosine_similarity(user_vector, company_vectors)[0]

    results = []
    for idx, company_id in enumerate(company_ids):
        score = round(float(similarities[idx]) * 100, 2)
        company = Company.objects.get(id=company_id)
        results.append((company.id, company.name, score))

    results.sort(key=lambda x: x[2], reverse=True)
    return results