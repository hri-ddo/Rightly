FROM python:3.11-slim

WORKDIR /app

COPY pyproject.toml README.md ./
COPY rightly_dev ./rightly_dev
COPY backend-ai ./backend-ai

RUN pip install --no-cache-dir -e ".[ai]"

WORKDIR /app/backend-ai
EXPOSE 8090

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8090"]