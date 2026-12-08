---
type: "query"
date: "2026-12-08T13:00:55.418391+00:00"
question: "Neon PostgreSQL switch local dev env handling"
contributor: "graphify"
source_nodes: ["application.yml,rightly_dev/cli.py,rightly_dev/env_sync.py,docker-compose.yml"]
---

# Q: Neon PostgreSQL switch local dev env handling

## Answer

Spring reads DATABASE_URL/POSTGRES_* from env via rightly api load_dotenv setdefault; infra CLI always starts local postgres; compose no profile skip; pgvector Flyway V4; backend-ai no DB; ensure_brew_env appends brew keys only

## Source Nodes

- application.yml,rightly_dev/cli.py,rightly_dev/env_sync.py,docker-compose.yml