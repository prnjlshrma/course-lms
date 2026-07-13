"""Resume routes: /api/resume"""
from datetime import datetime
from flask import Blueprint, request, jsonify, g
from ..models import db, Resume
from ..auth import require_auth

resume_bp = Blueprint("resume", __name__, url_prefix="/resume")

RESUME_FIELDS = [
    ("headline", "headline"),
    ("summary", "summary"),
    ("skills", "skills"),
    ("experience", "experience"),
    ("education", "education"),
    ("certifications", "certifications"),
    ("linkedinUrl", "linkedin_url"),
    ("githubUrl", "github_url"),
    ("portfolioUrl", "portfolio_url"),
]


@resume_bp.route("", methods=["GET"])
@require_auth
def get_resume():
    resume = Resume.query.filter_by(user_id=g.current_user.id).first()
    if not resume:
        return jsonify({"error": "Resume not found"}), 404
    return jsonify(resume.to_dict()), 200


@resume_bp.route("", methods=["POST"])
@require_auth
def create_resume():
    # Delete existing if present (upsert behaviour)
    Resume.query.filter_by(user_id=g.current_user.id).delete()
    data = request.get_json() or {}
    resume = Resume(user_id=g.current_user.id, updated_at=datetime.utcnow())
    for api_field, col in RESUME_FIELDS:
        if api_field in data:
            setattr(resume, col, data[api_field])
    db.session.add(resume)
    db.session.commit()
    return jsonify(resume.to_dict()), 201


@resume_bp.route("", methods=["PATCH"])
@require_auth
def update_resume():
    resume = Resume.query.filter_by(user_id=g.current_user.id).first()
    if not resume:
        return jsonify({"error": "Resume not found. Use POST to create it."}), 404
    data = request.get_json() or {}
    for api_field, col in RESUME_FIELDS:
        if api_field in data:
            setattr(resume, col, data[api_field])
    resume.updated_at = datetime.utcnow()
    db.session.commit()
    return jsonify(resume.to_dict()), 200
