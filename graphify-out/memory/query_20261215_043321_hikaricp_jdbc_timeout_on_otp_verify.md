---
type: "query"
date: "2026-12-15T04:33:21.992354+00:00"
question: "HikariCP JDBC timeout on OTP verify"
contributor: "graphify"
source_nodes: ["application.yml,AuthService,HikariPool"]
---

# Q: HikariCP JDBC timeout on OTP verify

## Answer

Neon closed idle JDBC connections; Hikari pool stale (total=0). Added hikari max-lifetime/keepalive in application.yml; API restart restores pool. OTP needs lawyer.dhaka.family@rightly.local not awyer typo.

## Source Nodes

- application.yml,AuthService,HikariPool