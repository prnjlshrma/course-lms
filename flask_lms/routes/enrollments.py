"""Enrollment routes: /api/enrollments/*"""
from flask import Blueprint, request, jsonify, g
from datetime import datetime
from ..models import db, Enrollment, Course
from ..auth import require_auth

enrollments_bp = Blueprint("enrollments", __name__, url_prefix="/enrollments")


@enrollments_bp.route("", methods=["GET"])
@require_auth
def list_my_enrollments():
    enrollments = Enrollment.query.filter_by(student_id=g.current_user.id).all()
    return jsonify([e.to_dict() for e in enrollments]), 200


@enrollments_bp.route("", methods=["POST"])
@require_auth
def create_enrollment():
    data = request.get_json() or {}
    course_id = data.get("courseId")
    if not course_id:
        return jsonify({"error": "'courseId' is required"}), 400

    course = Course.query.get_or_404(course_id)
    if not course.is_published:
        return jsonify({"error": "Course is not published"}), 400

    existing = Enrollment.query.filter_by(
        student_id=g.current_user.id, course_id=course_id
    ).first()
    if existing:
        return jsonify({"error": "Already enrolled in this course"}), 400

    enrollment = Enrollment(
        student_id=g.current_user.id,
        course_id=course_id,
        progress_percent=0,
    )
    db.session.add(enrollment)
    db.session.commit()
    return jsonify(enrollment.to_dict()), 201


@enrollments_bp.route("/<int:enrollment_id>/progress", methods=["PATCH"])
@require_auth
def update_progress(enrollment_id):
    enrollment = Enrollment.query.get_or_404(enrollment_id)
    if enrollment.student_id != g.current_user.id:
        return jsonify({"error": "Forbidden"}), 403
    data = request.get_json() or {}
    progress = data.get("progressPercent")
    if progress is None:
        return jsonify({"error": "'progressPercent' is required"}), 400
    enrollment.progress_percent = max(0, min(100, int(progress)))
    if enrollment.progress_percent >= 100 and not enrollment.completed_at:
        enrollment.completed_at = datetime.utcnow()
    db.session.commit()
    return jsonify(enrollment.to_dict()), 200
