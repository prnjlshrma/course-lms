"""
Seed script — populates the database with realistic demo data.
Run: python -m flask_lms.seed
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask_lms.app import create_app
from flask_lms.models import db, User, Course, Lesson, Enrollment, Assignment, Submission, Resume
from datetime import datetime, timedelta


def seed():
    app = create_app()
    with app.app_context():
        # Clear existing data
        db.drop_all()
        db.create_all()

        # ── Users ──────────────────────────────────────────────────────────────
        admin = User(username="admin", email="admin@lms.dev", role="admin",
                     first_name="Alex", last_name="Admin",
                     bio="Platform administrator")
        admin.set_password("admin123")

        instructor1 = User(username="sarah_teach", email="sarah@lms.dev", role="instructor",
                           first_name="Sarah", last_name="Johnson",
                           bio="Senior Python & Data Science instructor with 8 years of industry experience.")
        instructor1.set_password("password123")

        instructor2 = User(username="mike_dev", email="mike@lms.dev", role="instructor",
                           first_name="Michael", last_name="Chen",
                           bio="Full-stack developer passionate about teaching modern web development.")
        instructor2.set_password("password123")

        student1 = User(username="alice_learn", email="alice@lms.dev", role="student",
                        first_name="Alice", last_name="Walker",
                        bio="Aspiring Python developer transitioning from marketing.")
        student1.set_password("password123")

        student2 = User(username="bob_code", email="bob@lms.dev", role="student",
                        first_name="Bob", last_name="Martinez",
                        bio="Computer science student looking to build practical skills.")
        student2.set_password("password123")

        db.session.add_all([admin, instructor1, instructor2, student1, student2])
        db.session.flush()

        # ── Courses ────────────────────────────────────────────────────────────
        course1 = Course(
            title="Python for Beginners",
            description="A comprehensive introduction to Python programming. Learn variables, data types, control flow, functions, and object-oriented programming from scratch.",
            instructor_id=instructor1.id,
            category="Programming",
            level="beginner",
            thumbnail_url="https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=600",
            is_published=True,
        )
        course2 = Course(
            title="Data Science with Python",
            description="Master data analysis, visualization, and machine learning using Python, pandas, NumPy, and scikit-learn.",
            instructor_id=instructor1.id,
            category="Data Science",
            level="intermediate",
            thumbnail_url="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600",
            is_published=True,
        )
        course3 = Course(
            title="React & TypeScript Masterclass",
            description="Build production-ready React applications with TypeScript, hooks, context, and modern patterns.",
            instructor_id=instructor2.id,
            category="Web Development",
            level="intermediate",
            thumbnail_url="https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600",
            is_published=True,
        )
        course4 = Course(
            title="Flask REST API Development",
            description="Build scalable REST APIs with Flask, SQLAlchemy, JWT authentication, and MySQL. A Python developer's guide to backend engineering.",
            instructor_id=instructor1.id,
            category="Programming",
            level="advanced",
            thumbnail_url="https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600",
            is_published=True,
        )
        course5 = Course(
            title="DevOps Fundamentals",
            description="Learn CI/CD, Docker, Kubernetes, and cloud deployment with AWS.",
            instructor_id=instructor2.id,
            category="DevOps",
            level="intermediate",
            thumbnail_url="https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=600",
            is_published=True,
        )
        db.session.add_all([course1, course2, course3, course4, course5])
        db.session.flush()

        # ── Lessons ────────────────────────────────────────────────────────────
        py_lessons = [
            Lesson(course_id=course1.id, title="Introduction to Python", content="Python is a high-level, interpreted programming language known for its simplicity and readability...", order=1, duration_minutes=20),
            Lesson(course_id=course1.id, title="Variables and Data Types", content="In Python, variables are created when you assign a value. Python supports int, float, str, bool, list, tuple, dict, and set...", order=2, duration_minutes=25),
            Lesson(course_id=course1.id, title="Control Flow: if, elif, else", content="Control flow statements allow you to execute different code blocks based on conditions...", order=3, duration_minutes=30),
            Lesson(course_id=course1.id, title="Functions and Scope", content="Functions are reusable blocks of code. Define them with def keyword...", order=4, duration_minutes=35),
            Lesson(course_id=course1.id, title="Object-Oriented Programming", content="OOP in Python uses classes and objects. Every class is an instance of 'type'...", order=5, duration_minutes=45),
        ]
        flask_lessons = [
            Lesson(course_id=course4.id, title="Flask Basics & Project Setup", content="Flask is a lightweight WSGI web framework. Install with pip install flask...", order=1, duration_minutes=30),
            Lesson(course_id=course4.id, title="SQLAlchemy & Database Models", content="SQLAlchemy is Python's most popular ORM. We'll model our data as Python classes...", order=2, duration_minutes=40),
            Lesson(course_id=course4.id, title="JWT Authentication", content="JSON Web Tokens provide stateless authentication for REST APIs...", order=3, duration_minutes=35),
            Lesson(course_id=course4.id, title="REST Endpoint Design", content="RESTful API design principles: resources, verbs, status codes, and response shapes...", order=4, duration_minutes=40),
            Lesson(course_id=course4.id, title="MySQL Integration & Deployment", content="Connecting Flask to MySQL via SQLAlchemy. Production considerations and environment configuration...", order=5, duration_minutes=45),
        ]
        db.session.add_all(py_lessons + flask_lessons)
        db.session.flush()

        # ── Enrollments ────────────────────────────────────────────────────────
        enroll1 = Enrollment(student_id=student1.id, course_id=course1.id,
                             progress_percent=80, enrolled_at=datetime.utcnow() - timedelta(days=20))
        enroll2 = Enrollment(student_id=student1.id, course_id=course4.id,
                             progress_percent=40, enrolled_at=datetime.utcnow() - timedelta(days=10))
        enroll3 = Enrollment(student_id=student2.id, course_id=course1.id,
                             progress_percent=100,
                             enrolled_at=datetime.utcnow() - timedelta(days=30),
                             completed_at=datetime.utcnow() - timedelta(days=5))
        enroll4 = Enrollment(student_id=student2.id, course_id=course3.id,
                             progress_percent=60, enrolled_at=datetime.utcnow() - timedelta(days=15))
        db.session.add_all([enroll1, enroll2, enroll3, enroll4])
        db.session.flush()

        # ── Assignments ────────────────────────────────────────────────────────
        assign1 = Assignment(course_id=course1.id, title="Build a Calculator",
                             description="Create a command-line calculator that supports +, -, *, /. Handle edge cases like division by zero.",
                             max_points=100,
                             due_date=datetime.utcnow() + timedelta(days=7))
        assign2 = Assignment(course_id=course4.id, title="Implement a REST API",
                             description="Build a simple TODO REST API with Flask and SQLAlchemy. Include CRUD endpoints and JWT authentication.",
                             max_points=150,
                             due_date=datetime.utcnow() + timedelta(days=14))
        db.session.add_all([assign1, assign2])
        db.session.flush()

        # ── Submissions ────────────────────────────────────────────────────────
        sub1 = Submission(
            assignment_id=assign1.id, student_id=student1.id,
            content="def add(a, b): return a + b\n# Full calculator implementation...",
            grade=92, feedback="Excellent work! Clean code and good error handling.",
        )
        db.session.add(sub1)
        db.session.flush()

        # ── Resumes ────────────────────────────────────────────────────────────
        resume1 = Resume(
            user_id=student1.id,
            headline="Junior Python Developer | Data Enthusiast",
            summary="Marketing professional transitioning to software development with a focus on Python and data analysis. Passionate about building tools that solve real problems.",
            skills="Python, Flask, SQLAlchemy, pandas, NumPy, SQL, Git, REST APIs",
            experience='[{"title":"Marketing Analyst","company":"Acme Corp","years":"2019-2022","desc":"Data-driven campaign analysis using Excel and Python scripts."}]',
            education='[{"degree":"B.Sc. Marketing","institution":"State University","year":"2019"}]',
            certifications="Python for Everybody (Coursera), Google Data Analytics Certificate",
            linkedin_url="https://linkedin.com/in/alice-walker",
            github_url="https://github.com/alice-learn",
        )
        db.session.add(resume1)

        db.session.commit()
        print("✅ Database seeded successfully!")
        print(f"   Admin: admin@lms.dev / admin123")
        print(f"   Instructor: sarah@lms.dev / password123")
        print(f"   Student: alice@lms.dev / password123")


if __name__ == "__main__":
    seed()
