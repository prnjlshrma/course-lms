"""
Flask LMS Application Factory
"""
from flask import Flask, jsonify
from flask_cors import CORS

from .config import Config
from .models import db
from .routes.auth import auth_bp
from .routes.courses import courses_bp
from .routes.enrollments import enrollments_bp
from .routes.assignments import assignments_bp, submissions_bp
from .routes.users import users_bp
from .routes.dashboard import dashboard_bp
from .routes.resume import resume_bp


def create_app(config_class=Config) -> Flask:
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Extensions
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    db.init_app(app)

    # Register blueprints under /api prefix
    prefix = "/api"
    app.register_blueprint(auth_bp, url_prefix=f"{prefix}/auth")
    app.register_blueprint(courses_bp, url_prefix=f"{prefix}/courses")
    app.register_blueprint(enrollments_bp, url_prefix=f"{prefix}/enrollments")
    app.register_blueprint(assignments_bp, url_prefix=f"{prefix}/assignments")
    app.register_blueprint(submissions_bp, url_prefix=f"{prefix}/submissions")
    app.register_blueprint(users_bp, url_prefix=f"{prefix}/users")
    app.register_blueprint(dashboard_bp, url_prefix=f"{prefix}/dashboard")
    app.register_blueprint(resume_bp, url_prefix=f"{prefix}/resume")

    # Health check
    @app.route("/api/healthz")
    def health():
        return jsonify({"status": "ok"}), 200

    # 404 handler
    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Not found"}), 404

    # 405 handler
    @app.errorhandler(405)
    def method_not_allowed(e):
        return jsonify({"error": "Method not allowed"}), 405

    # Create all tables on first run
    with app.app_context():
        db.create_all()

    return app
