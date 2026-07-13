"""
Entry point for the Flask LMS server.
Listens on PORT (default 8080) to match the Replit proxy routing for /api.
"""
import os
from .app import create_app

app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8080))
    debug = os.environ.get("FLASK_DEBUG", "0") == "1"
    app.run(host="0.0.0.0", port=port, debug=debug)
