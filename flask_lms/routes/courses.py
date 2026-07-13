"""Course and Lesson routes: /api/courses/*"""
from flask import Blueprint, request, jsonify, g
from sqlalchemy import func
from ..models import db, Course, Lesson, Enrollment
from ..auth import require_auth, require_role

courses_bp = Blueprint("courses", __name__, url_prefix="/courses")


# ── Courses ───────────────────────────────────────────────────────────────────

@courses_bp.route("", methods=["GET"])
def list_courses():
    q = Course.query.filter_by(is_published=True)
    if category := request.args.get("category"):
        q = q.filter(Course.category == category)
    if level := request.args.get("level"):
        q = q.filter(Course.level == level)
    if search := request.args.get("search"):
        q = q.filter(Course.title.ilike(f"%{search}%"))
    courses = q.order_by(Course.created_at.desc()).all()
    return jsonify([c.to_dict() for c in courses]), 200


@courses_bp.route("", methods=["POST"])
@require_auth
def create_course():
    if g.current_user.role not in ("instructor", "admin"):
        return jsonify({"error": "Only instructors and admins can create courses"}), 403
    data = request.get_json() or {}
    if not data.get("title"):
        return jsonify({"error": "'title' is required"}), 400
    course = Course(
        title=data["title"],
        description=data.get("description"),
        instructor_id=g.current_user.id,
        category=data.get("category"),
        level=data.get("level"),
        thumbnail_url=data.get("thumbnailUrl"),
        is_published=data.get("isPublished", False),
    )
    db.session.add(course)
    db.session.commit()
    return jsonify(course.to_dict()), 201


@courses_bp.route("/featured", methods=["GET"])
def list_featured():
    # Featured = published courses sorted by enrollment count (top 6)
    courses = (
        Course.query
        .filter_by(is_published=True)
        .join(Enrollment, Enrollment.course_id == Course.id, isouter=True)
        .group_by(Course.id)
        .order_by(func.count(Enrollment.id).desc())
        .limit(6)
        .all()
    )
    return jsonify([c.to_dict() for c in courses]), 200


@courses_bp.route("/categories", methods=["GET"])
def list_categories():
    rows = (
        db.session.query(Course.category, func.count(Course.id).label("count"))
        .filter(Course.is_published == True, Course.category != None)
        .group_by(Course.category)
        .all()
    )
    return jsonify([{"category": r.category, "count": r.count} for r in rows]), 200


@courses_bp.route("/<int:course_id>", methods=["GET"])
def get_course(course_id):
    course = Course.query.get_or_404(course_id)
    return jsonify(course.to_detail_dict()), 200


@courses_bp.route("/<int:course_id>", methods=["PATCH"])
@require_auth
def update_course(course_id):
    course = Course.query.get_or_404(course_id)
    if g.current_user.role != "admin" and course.instructor_id != g.current_user.id:
        return jsonify({"error": "Forbidden"}), 403
    data = request.get_json() or {}
    for field, col in (
        ("title", "title"), ("description", "description"),
        ("category", "category"), ("level", "level"),
        ("thumbnailUrl", "thumbnail_url"), ("isPublished", "is_published"),
    ):
        if field in data:
            setattr(course, col, data[field])
    db.session.commit()
    return jsonify(course.to_dict()), 200


@courses_bp.route("/<int:course_id>", methods=["DELETE"])
@require_auth
def delete_course(course_id):
    course = Course.query.get_or_404(course_id)
    if g.current_user.role != "admin" and course.instructor_id != g.current_user.id:
        return jsonify({"error": "Forbidden"}), 403
    db.session.delete(course)
    db.session.commit()
    return "", 204


# ── Lessons ───────────────────────────────────────────────────────────────────

@courses_bp.route("/<int:course_id>/lessons", methods=["GET"])
def list_lessons(course_id):
    Course.query.get_or_404(course_id)
    lessons = Lesson.query.filter_by(course_id=course_id).order_by(Lesson.order).all()
    return jsonify([l.to_dict() for l in lessons]), 200


@courses_bp.route("/<int:course_id>/lessons", methods=["POST"])
@require_auth
def create_lesson(course_id):
    course = Course.query.get_or_404(course_id)
    if g.current_user.role != "admin" and course.instructor_id != g.current_user.id:
        return jsonify({"error": "Forbidden"}), 403
    data = request.get_json() or {}
    if not data.get("title"):
        return jsonify({"error": "'title' is required"}), 400
    lesson = Lesson(
        course_id=course_id,
        title=data["title"],
        content=data.get("content"),
        video_url=data.get("videoUrl"),
        order=data.get("order", 0),
        duration_minutes=data.get("durationMinutes"),
    )
    db.session.add(lesson)
    db.session.commit()
    return jsonify(lesson.to_dict()), 201


@courses_bp.route("/<int:course_id>/lessons/<int:lesson_id>", methods=["GET"])
def get_lesson(course_id, lesson_id):
    lesson = Lesson.query.filter_by(id=lesson_id, course_id=course_id).first_or_404()
    return jsonify(lesson.to_dict()), 200


@courses_bp.route("/<int:course_id>/lessons/<int:lesson_id>", methods=["PATCH"])
@require_auth
def update_lesson(course_id, lesson_id):
    course = Course.query.get_or_404(course_id)
    lesson = Lesson.query.filter_by(id=lesson_id, course_id=course_id).first_or_404()
    if g.current_user.role != "admin" and course.instructor_id != g.current_user.id:
        return jsonify({"error": "Forbidden"}), 403
    data = request.get_json() or {}
    for field, col in (
        ("title", "title"), ("content", "content"),
        ("videoUrl", "video_url"), ("order", "order"),
        ("durationMinutes", "duration_minutes"),
    ):
        if field in data:
            setattr(lesson, col, data[field])
    db.session.commit()
    return jsonify(lesson.to_dict()), 200


@courses_bp.route("/<int:course_id>/lessons/<int:lesson_id>", methods=["DELETE"])
@require_auth
def delete_lesson(course_id, lesson_id):
    course = Course.query.get_or_404(course_id)
    lesson = Lesson.query.filter_by(id=lesson_id, course_id=course_id).first_or_404()
    if g.current_user.role != "admin" and course.instructor_id != g.current_user.id:
        return jsonify({"error": "Forbidden"}), 403
    db.session.delete(lesson)
    db.session.commit()
    return "", 204
