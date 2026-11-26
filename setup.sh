#!/usr/bin/env bash

set -euo pipefail

# Move to the project directory
cd "$(dirname "$0")"

echo "Restoring EduLearn LMS..."

# Check required tools
for tool in python3 npm; do
    if ! command -v "$tool" >/dev/null 2>&1; then
        echo "Missing required tool: $tool"
        exit 1
    fi
done

# Create the Python environment if missing
if [ ! -f ".venv/bin/activate" ]; then
    python3 -m venv .venv
fi

# Activate Python environment
source .venv/bin/activate

# Install backend dependencies
python -m pip install -r requirements.txt

# Prepare database tables
python manage.py migrate --noinput

# Install frontend dependencies if missing
if [ ! -x "frontend/node_modules/.bin/next" ]; then
    (
        cd frontend
        npm ci
    )
fi

# Restore the development API URL if missing
if [ ! -f "frontend/.env.local" ]; then
    printf 'DJANGO_API_URL=http://127.0.0.1:8000\n' \
        > frontend/.env.local
fi

# Verify Django configuration
python manage.py check

echo "EduLearn LMS setup completed!"
