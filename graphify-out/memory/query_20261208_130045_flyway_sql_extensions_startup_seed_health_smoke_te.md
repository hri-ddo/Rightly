---
type: "query"
date: "2026-12-08T13:00:45.705910+00:00"
question: "Flyway SQL extensions startup seed health smoke tests Neon dev DB"
contributor: "graphify"
source_nodes: ["ProfessionalSeedRunner,HealthService,HealthController"]
---

# Q: Flyway SQL extensions startup seed health smoke tests Neon dev DB

## Answer

Flyway V1-V4 in backend-java/src/main/resources/db/migration; extensions pgcrypto (V1) and vector (V4); ProfessionalSeedRunner seeds 3 professionals; GET /api/health checks postgres+redis; smoke test manual in README; no Neon-specific docs; JDBC ssl not documented

## Source Nodes

- ProfessionalSeedRunner,HealthService,HealthController