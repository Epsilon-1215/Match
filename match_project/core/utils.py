import re

# Predefined skills list across industries
SKILLS_DICTIONARY = [
    # Programming Languages
    "python", "javascript", "typescript", "java", "c++", "c#", "ruby", "php", "go", "rust", "scala", "swift", "kotlin", "r", "bash", "shell", "perl", "sql", "html", "css", "sass", "less",
    # Frameworks & Libraries
    "django", "flask", "fastapi", "react", "angular", "vue", "next.js", "express", "spring boot", "laravel", "asp.net", "net core", "jquery", "bootstrap", "tailwind", "redux", "node.js",
    # Machine Learning & Data Science
    "numpy", "pandas", "scikit-learn", "tensorflow", "pytorch", "keras", "nltk", "spacy", "opencv", "matplotlib", "seaborn", "tableau", "powerbi", "hadoop", "spark", "hive", "machine learning", "deep learning", "nlp", "computer vision",
    # Databases & Caching
    "postgresql", "mysql", "sqlite", "mongodb", "redis", "elasticsearch", "cassandra", "mariadb", "oracle",
    # DevOps & Cloud
    "aws", "azure", "gcp", "docker", "kubernetes", "jenkins", "gitlab", "github actions", "terraform", "ansible", "puppet", "chef", "linux", "nginx", "apache", "ci/cd",
    # Tools, Methodologies & Operations
    "git", "jira", "confluence", "agile", "scrum", "kanban", "trello", "sdlc", "graphql", "rest api", "grpc", "soap", "swagger", "postman", "unit testing", "selenium", "cypress", "jest", "pytest", "mocha", "figma", "adobe xd"
]

# Precompiled regex patterns — built once at import time instead of
# re-compiling ~100 patterns on every call. Matters once this runs
# across thousands of JSearch postings during ingestion, not just
# a single resume at a time.
COMPILED_SKILL_PATTERNS = {
    skill: re.compile(
        r'(?<=[\s,;:\(\)\{\}\[\]\.\?\!\-\/])' + re.escape(skill) + r'(?=[\s,;:\(\)\{\}\[\]\.\?\!\-\/])'
    )
    for skill in SKILLS_DICTIONARY
}



def clean_text(text):
    """
    Cleans raw text by:
    - Lowercasing
    - Standardizing whitespace
    - Removing special characters except essential tech characters (+, #, ., -)
    """
    if not text or not isinstance(text, str):
        return ""

    # Lowercase
    text = text.lower()

    # Replace tabs/newlines
    text = re.sub(r'[\r\n\t]+', ' ', text)

    # Remove characters except alphanumeric, spaces, and . + # -
    # This keeps c++, c#, .net, node.js, ci/cd intact
    text = re.sub(r'[^a-zA-Z0-9\s\.\+#\-]', '', text)

    # Remove extra spaces
    text = re.sub(r'\s+', ' ', text).strip()
    return text


def extract_skills_from_text(text):
    """
    Extracts matches from the predefined skills dictionary contained in text.
    Handles boundaries properly so 'go' doesn't match 'good' or 'google'.
    """
    cleaned = " " + clean_text(text) + " "
    extracted = [
        skill for skill, pattern in COMPILED_SKILL_PATTERNS.items()
        if pattern.search(cleaned)
    ]
    return sorted(extracted)


def normalize_salary(salary_min, salary_max):
    """
    Normalizes salary fields:
    Handles cases where hourly salaries are provided (e.g. $25 - $45/hr) by converting to yearly approximation.
    Assumes anything below 200 is an hourly wage and scales to annual (assuming 2000 hours/year).
    """
    try:
        s_min = float(salary_min) if salary_min is not None else None
        s_max = float(salary_max) if salary_max is not None else None

        # Approximate conversion for hourly rates: hourly * 2000 hours
        if s_min is not None and s_min < 200:
            s_min = s_min * 2000
        if s_max is not None and s_max < 200:
            s_max = s_max * 2000

        return s_min, s_max
    except (ValueError, TypeError):
        return None, None
