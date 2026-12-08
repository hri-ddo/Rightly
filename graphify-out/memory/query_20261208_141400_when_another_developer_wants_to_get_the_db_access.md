---
type: "query"
date: "2026-12-08T14:14:00.283417+00:00"
question: "when another developer wants to get the db access of neon how can he do so?"
contributor: "graphify"
source_nodes: ["README.md,Option C Neon PostgreSQL,.env"]
---

# Q: when another developer wants to get the db access of neon how can he do so?

## Answer

GitHub does not grant Neon access. Invite them as a Neon Editor (or send the direct connection string privately), then they put DATABASE_URL, POSTGRES_USER, POSTGRES_PASSWORD, and POSTGRES_DB in the gitignored root .env. Use the direct host, not the pooler. Redis and Mailpit stay local. A Viewer cannot see connection strings.

## Source Nodes

- README.md,Option C Neon PostgreSQL,.env