# MATCH - Job Compatibility Platform

## Setup Instructions

1. Create a virtual environment:
   `python -m venv venv`
2. Activate the virtual environment:
   Windows: `venv\Scripts\activate`
   Mac/Linux: `source venv/bin/activate`
3. Install dependencies:
   `pip install -r requirements.txt`
4. Run migrations:
   `python manage.py makemigrations`
   `python manage.py migrate`
5. Create a superuser:
   `python manage.py createsuperuser`
6. Run the server:
   `python manage.py runserver`
