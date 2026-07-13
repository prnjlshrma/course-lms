"""Dashboard routes: /api/dashboard/*"""
from flask import Blueprint, jsonify, g
from sqlalchemy import func
from ..models import db, User, Course, Enrollment, Assignment, Submission
from ..auth import require_auth

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/dashboard")


@dashboard_bp.route("/stats", methods=["GET"])
@require_auth
def get_stats():
    """Platform-wide stats for admins and instructors."""
    total_courses = Course.query.filter_by(is_published=True).count()
    total_students = User.query.filter_by(role="student").count()
    total_instructors = User.query.filter_by(role="instructor").count()
    total_enrollments = Enrollment.query.count()

    recent_enrollments = (
        Enrollment.query
        .order_by(Enrollment.enrolled_at.desc())
        .limit(5)
        .all()
    )

    categories = (
        db.session.query(Course.category, func.count(Course.id).label("count"))
        .filter(Course.is_published == True, Course.category != None)
        .group_by(Course.category)
        .all()
    )

    return jsonify({
        "totalCourses": total_courses,
        "totalStudents": total_students,
        "totalInstructors": total_instructors,
        "totalEnrollments": total_enrollments,
        "recentEnrollments": [e.to_dict() for e in recent_enrollments],
        "coursesByCategory": [{"category": r.category, "count": r.count} for r in categories],
    }), 200


@dashboard_bp.route("/student", methods=["GET"])
@require_auth
def get_student_dashboard():
    """Student-specific dashboard stats."""
    student_id = g.current_user.id
    enrolled_courses = Enrollment.query.filter_by(student_id=student_id).count()
    completed_courses = Enrollment.query.filter_by(
        student_id=student_id, progress_percent=100
    ).count()

    # Average progress
    avg_result = db.session.query(
        func.avg(Enrollment.progress_percent)
    ).filter_by(student_id=student_id).scalar()
    avg_progress = int(avg_result or 0)

    # Pending assignments: enrolled courses' assignments not yet submitted
    submitted_assignment_ids = (
        db.session.query(Submission.assignment_id)
        .filter_by(student_id=student_id)
        .subquery()
    )
    enrolled_course_ids = (
        db.session.query(Enrollment.course_id)
        .filter_by(student_id=student_id)
        .subquery()
    )
    pending_assignments = (
        Assignment.query
        .filter(Assignment.course_id.in_(enrolled_course_ids))
        .filter(Assignment.id.not_in(submitted_assignment_ids))
        .count()
    )

    recent_activity = (
        Enrollment.query
        .filter_by(student_id=student_id)
        .order_by(Enrollment.enrolled_at.desc())
        .limit(5)
        .all()
    )

    return jsonify({
        "enrolledCourses": enrolled_courses,
        "completedCourses": completed_courses,
        "avgProgress": avg_progress,
        "pendingAssignments": pending_assignments,
        "recentActivity": [e.to_dict() for e in recent_activity],
    }), 200
