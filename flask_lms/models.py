"""
SQLAlchemy models for the LMS.
Designed to work with SQLite (dev) and MySQL (production).
All relationships use lazy loading for simplicity.
"""
from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="student")  # student | instructor | admin
    first_name = db.Column(db.String(80))
    last_name = db.Column(db.String(80))
    bio = db.Column(db.Text)
    avatar_url = db.Column(db.String(500))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    courses_taught = db.relationship("Course", backref="instructor", lazy="dynamic")
    enrollments = db.relationship("Enrollment", backref="student", lazy="dynamic")
    submissions = db.relationship("Submission", backref="student", lazy="dynamic")
    resume = db.relationship("Resume", backref="user", uselist=False)

    def set_password(self, password: str) -> None:
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "username": self.username,
            "email": self.email,
            "role": self.role,
            "firstName": self.first_name,
            "lastName": self.last_name,
            "bio": self.bio,
            "avatarUrl": self.avatar_url,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }


class Course(db.Model):
    __tablename__ = "courses"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    instructor_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    category = db.Column(db.String(100), index=True)
    level = db.Column(db.String(50))  # beginner | intermediate | advanced
    thumbnail_url = db.Column(db.String(500))
    is_published = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    lessons = db.relationship("Lesson", backref="course", lazy="dynamic", order_by="Lesson.order")
    enrollments = db.relationship("Enrollment", backref="course", lazy="dynamic")
    assignments = db.relationship("Assignment", backref="course", lazy="dynamic")

    def to_dict(self, include_instructor_name: bool = True) -> dict:
        result = {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "instructorId": self.instructor_id,
            "category": self.category,
            "level": self.level,
            "thumbnailUrl": self.thumbnail_url,
            "isPublished": self.is_published,
            "enrollmentCount": self.enrollments.count(),
            "lessonCount": self.lessons.count(),
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }
        if include_instructor_name and self.instructor:
            name_parts = [self.instructor.first_name, self.instructor.last_name]
            result["instructorName"] = " ".join(p for p in name_parts if p) or self.instructor.username
        else:
            result["instructorName"] = None
        return result

    def to_detail_dict(self) -> dict:
        d = self.to_dict()
        d["lessons"] = [l.to_dict() for l in self.lessons.order_by(Lesson.order)]
        return d


class Lesson(db.Model):
    __tablename__ = "lessons"

    id = db.Column(db.Integer, primary_key=True)
    course_id = db.Column(db.Integer, db.ForeignKey("courses.id"), nullable=False, index=True)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text)
    video_url = db.Column(db.String(500))
    order = db.Column(db.Integer, default=0)
    duration_minutes = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "courseId": self.course_id,
            "title": self.title,
            "content": self.content,
            "videoUrl": self.video_url,
            "order": self.order,
            "durationMinutes": self.duration_minutes,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }


class Enrollment(db.Model):
    __tablename__ = "enrollments"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    course_id = db.Column(db.Integer, db.ForeignKey("courses.id"), nullable=False, index=True)
    enrolled_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    progress_percent = db.Column(db.Integer, default=0)

    __table_args__ = (
        db.UniqueConstraint("student_id", "course_id", name="uq_student_course"),
    )

    def to_dict(self) -> dict:
        course_title = self.course.title if self.course else None
        course_thumb = self.course.thumbnail_url if self.course else None
        return {
            "id": self.id,
            "studentId": self.student_id,
            "courseId": self.course_id,
            "courseTitle": course_title,
            "courseThumbnail": course_thumb,
            "enrolledAt": self.enrolled_at.isoformat() if self.enrolled_at else None,
            "completedAt": self.completed_at.isoformat() if self.completed_at else None,
            "progressPercent": self.progress_percent,
        }


class Assignment(db.Model):
    __tablename__ = "assignments"

    id = db.Column(db.Integer, primary_key=True)
    course_id = db.Column(db.Integer, db.ForeignKey("courses.id"), nullable=False, index=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    due_date = db.Column(db.DateTime)
    max_points = db.Column(db.Integer, default=100)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    submissions = db.relationship("Submission", backref="assignment", lazy="dynamic")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "courseId": self.course_id,
            "title": self.title,
            "description": self.description,
            "dueDate": self.due_date.isoformat() if self.due_date else None,
            "maxPoints": self.max_points,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }


class Submission(db.Model):
    __tablename__ = "submissions"

    id = db.Column(db.Integer, primary_key=True)
    assignment_id = db.Column(db.Integer, db.ForeignKey("assignments.id"), nullable=False, index=True)
    student_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    content = db.Column(db.Text)
    submitted_at = db.Column(db.DateTime, default=datetime.utcnow)
    grade = db.Column(db.Integer)
    feedback = db.Column(db.Text)

    def to_dict(self) -> dict:
        student_name = None
        if self.student:
            parts = [self.student.first_name, self.student.last_name]
            student_name = " ".join(p for p in parts if p) or self.student.username
        return {
            "id": self.id,
            "assignmentId": self.assignment_id,
            "studentId": self.student_id,
            "studentName": student_name,
            "content": self.content,
            "submittedAt": self.submitted_at.isoformat() if self.submitted_at else None,
            "grade": self.grade,
            "feedback": self.feedback,
        }


class Resume(db.Model):
    __tablename__ = "resumes"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), unique=True, nullable=False)
    headline = db.Column(db.String(200))
    summary = db.Column(db.Text)
    skills = db.Column(db.Text)        # comma-separated or JSON string
    experience = db.Column(db.Text)    # JSON/markdown
    education = db.Column(db.Text)     # JSON/markdown
    certifications = db.Column(db.Text)
    linkedin_url = db.Column(db.String(500))
    github_url = db.Column(db.String(500))
    portfolio_url = db.Column(db.String(500))
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "userId": self.user_id,
            "headline": self.headline,
            "summary": self.summary,
            "skills": self.skills,
            "experience": self.experience,
            "education": self.education,
            "certifications": self.certifications,
            "linkedinUrl": self.linkedin_url,
            "githubUrl": self.github_url,
            "portfolioUrl": self.portfolio_url,
            "updatedAt": self.updated_at.isoformat() if self.updated_at else None,
        }
