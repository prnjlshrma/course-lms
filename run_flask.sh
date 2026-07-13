#!/usr/bin/env bash
# Install Flask dependencies and start the LMS server
set -e

pip install flask flask-sqlalchemy flask-cors werkzeug pyjwt --quiet

# Seed the database if it doesn't exist yet
if [ ! -f "flask_lms.db" ]; then
  echo "Seeding database..."
  python -m flask_lms.seed
fi

exec python -m flask_lms.main
