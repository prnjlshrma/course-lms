"""Assignment and Submission routes: /api/assignments/*, /api/submissions/*"""
from datetime import datetime
from flask import Blueprint, request, jsonify, g
from ..models import db, Assignment, Submission, Course
from ..auth import require_auth

assignments_bp = Blueprint("assignments", __name__, url_prefix="/assignments")
submissions_bp = Blueprint("submissions", __name__, url_prefix="/submissions")


# ── Assignments ───────────────────────────────────────────────────────────────

@assignments_bp.route("", methods=["GET"])
@require_auth
def list_assignments():
    q = Assignment.query
    if course_id := request.args.get("courseId"):
        q = q.filter_by(course_id=int(course_id))
    assignments = q.order_by(Assignment.due_date).all()
    return jsonify([a.to_dict() for a in assignments]), 200


@assignments_bp.route("", methods=["POST"])
@require_auth
def create_assignment():
    if g.current_user.role not in ("instructor", "admin"):
        return jsonify({"error": "Forbidden"}), 403
    data = request.get_json() or {}
    for f in ("courseId", "title", "maxPoints"):
        if not data.get(f):
            return jsonify({"error": f"'{f}' is required"}), 400
    due_date = None
    if data.get("dueDate"):
        try:
            due_date = datetime.fromisoformat(data["dueDate"].replace("Z", "+00:00"))
        except ValueError:
            return jsonify({"error": "Invalid dueDate format"}), 400
    assignment = Assignment(
        course_id=data["courseId"],
        title=data["title"],
        description=data.get("description"),
        due_date=due_date,
        max_points=data["maxPoints"],
    )
    db.session.add(assignment)
    db.session.commit()
    return jsonify(assignment.to_dict()), 201


@assignments_bp.route("/<int:assignment_id>", methods=["GET"])
@require_auth
def get_assignment(assignment_id):
    assignment = Assignment.query.get_or_404(assignment_id)
    return jsonify(assignment.to_dict()), 200


@assignments_bp.route("/<int:assignment_id>", methods=["PATCH"])
@require_auth
def update_assignment(assignment_id):
    assignment = Assignment.query.get_or_404(assignment_id)
    course = Course.query.get(assignment.course_id)
    if g.current_user.role != "admin" and course and course.instructor_id != g.current_user.id:
        return jsonify({"error": "Forbidden"}), 403
    data = request.get_json() or {}
    for field, col in (
        ("title", "title"), ("description", "description"),
        ("maxPoints", "max_points"),
    ):
        if field in data:
            setattr(assignment, col, data[field])
    if "dueDate" in data and data["dueDate"]:
        try:
            assignment.due_date = datetime.fromisoformat(data["dueDate"].replace("Z", "+00:00"))
        except ValueError:
            return jsonify({"error": "Invalid dueDate format"}), 400
    db.session.commit()
    return jsonify(assignment.to_dict()), 200


@assignments_bp.route("/<int:assignment_id>", methods=["DELETE"])
@require_auth
def delete_assignment(assignment_id):
    assignment = Assignment.query.get_or_404(assignment_id)
    course = Course.query.get(assignment.course_id)
    if g.current_user.role != "admin" and course and course.instructor_id != g.current_user.id:
        return jsonify({"error": "Forbidden"}), 403
    db.session.delete(assignment)
    db.session.commit()
    return "", 204


# ── Submissions ───────────────────────────────────────────────────────────────

@submissions_bp.route("", methods=["GET"])
@require_auth
def list_submissions():
    q = Submission.query
    if assignment_id := request.args.get("assignmentId"):
        q = q.filter_by(assignment_id=int(assignment_id))
    elif g.current_user.role == "student":
        q = q.filter_by(student_id=g.current_user.id)
    submissions = q.order_by(Submission.submitted_at.desc()).all()
    return jsonify([s.to_dict() for s in submissions]), 200


@submissions_bp.route("", methods=["POST"])
@require_auth
def create_submission():
    data = request.get_json() or {}
    if not data.get("assignmentId") or not data.get("content"):
        return jsonify({"error": "'assignmentId' and 'content' are required"}), 400
    # Prevent duplicate submissions
    existing = Submission.query.filter_by(
        assignment_id=data["assignmentId"], student_id=g.current_user.id
    ).first()
    if existing:
        return jsonify({"error": "Already submitted for this assignment"}), 400
    submission = Submission(
        assignment_id=data["assignmentId"],
        student_id=g.current_user.id,
        content=data["content"],
    )
    db.session.add(submission)
    db.session.commit()
    return jsonify(submission.to_dict()), 201


@submissions_bp.route("/<int:submission_id>/grade", methods=["PATCH"])
@require_auth
def grade_submission(submission_id):
    if g.current_user.role not in ("instructor", "admin"):
        return jsonify({"error": "Forbidden"}), 403
    submission = Submission.query.get_or_404(submission_id)
    data = request.get_json() or {}
    if "grade" not in data:
        return jsonify({"error": "'grade' is required"}), 400
    submission.grade = int(data["grade"])
    submission.feedback = data.get("feedback")
    db.session.commit()
    return jsonify(submission.to_dict()), 200
