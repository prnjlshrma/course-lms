"""Authentication routes: /api/auth/*"""
from flask import Blueprint, request, jsonify, g
from ..models import db, User
from ..auth import create_token, require_auth

auth_bp = Blueprint("auth", __name__, url_prefix="/auth")


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    required = ("username", "email", "password", "role")
    for field in required:
        if not data.get(field):
            return jsonify({"error": f"'{field}' is required"}), 400

    if data["role"] not in ("student", "instructor", "admin"):
        return jsonify({"error": "role must be student, instructor, or admin"}), 400

    if User.query.filter_by(email=data["email"]).first():
        return jsonify({"error": "Email already registered"}), 400
    if User.query.filter_by(username=data["username"]).first():
        return jsonify({"error": "Username already taken"}), 400

    user = User(
        username=data["username"],
        email=data["email"],
        role=data["role"],
        first_name=data.get("firstName"),
        last_name=data.get("lastName"),
    )
    user.set_password(data["password"])
    db.session.add(user)
    db.session.commit()

    return jsonify({"token": create_token(user.id), "user": user.to_dict()}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    user = User.query.filter_by(email=data.get("email", "")).first()
    if not user or not user.check_password(data.get("password", "")):
        return jsonify({"error": "Invalid email or password"}), 401
    return jsonify({"token": create_token(user.id), "user": user.to_dict()}), 200


@auth_bp.route("/me", methods=["GET"])
@require_auth
def me():
    return jsonify(g.current_user.to_dict()), 200
