"""User routes: /api/users/*"""
from flask import Blueprint, request, jsonify, g
from ..models import db, User
from ..auth import require_auth

users_bp = Blueprint("users", __name__, url_prefix="/users")


@users_bp.route("", methods=["GET"])
@require_auth
def list_users():
    if g.current_user.role != "admin":
        return jsonify({"error": "Forbidden"}), 403
    q = User.query
    if role := request.args.get("role"):
        q = q.filter_by(role=role)
    users = q.order_by(User.created_at.desc()).all()
    return jsonify([u.to_dict() for u in users]), 200


@users_bp.route("/<int:user_id>", methods=["GET"])
@require_auth
def get_user(user_id):
    user = User.query.get_or_404(user_id)
    return jsonify(user.to_dict()), 200


@users_bp.route("/<int:user_id>", methods=["PATCH"])
@require_auth
def update_user(user_id):
    if g.current_user.id != user_id and g.current_user.role != "admin":
        return jsonify({"error": "Forbidden"}), 403
    user = User.query.get_or_404(user_id)
    data = request.get_json() or {}
    for field, col in (
        ("firstName", "first_name"), ("lastName", "last_name"),
        ("bio", "bio"), ("avatarUrl", "avatar_url"),
    ):
        if field in data:
            setattr(user, col, data[field])
    db.session.commit()
    return jsonify(user.to_dict()), 200
