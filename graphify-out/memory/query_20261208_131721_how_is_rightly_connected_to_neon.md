---
type: "query"
date: "2026-12-08T13:17:21.700600+00:00"
question: "How is Rightly connected to Neon?"
contributor: "graphify"
source_nodes: ["application.yml,ProfessionalSeedRunner,V1__init_core.sql,README.md"]
---

# Q: How is Rightly connected to Neon?

## Answer

The Spring Boot API uses a direct PostgreSQL 16 endpoint in the Hriddo Neon project Rightly. Flyway migrations V1-V4 and the three demo professionals are in that database; Redis and Mailpit stay local.

## Source Nodes

- application.yml,ProfessionalSeedRunner,V1__init_core.sql,README.md