FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /srv/backend
COPY backend/requirements.txt .
# Keep completed downloads across builds. Retry the whole resolution as
# pip can report an unreachable package index as an empty version list.
RUN --mount=type=cache,target=/root/.cache/pip,sharing=locked \
    set -eu; \
    for attempt in 1 2 3; do \
        if python -m pip install --disable-pip-version-check --timeout 120 --retries 6 \
            --only-binary=:all: -r requirements.txt; then exit 0; fi; \
        if [ "$attempt" = 3 ]; then exit 1; fi; \
        echo "Dependency installation failed. Retrying after backoff..."; \
        sleep "$((attempt * 10))"; \
    done
COPY backend/ .
COPY supabase/migrations /srv/supabase/migrations
USER 10001
CMD ["sh","-c","exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --no-access-log"]
