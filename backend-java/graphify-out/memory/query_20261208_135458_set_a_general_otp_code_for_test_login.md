---
type: "query"
date: "2026-12-08T13:54:58.379230+00:00"
question: "set a general OTP code for test login"
contributor: "graphify"
source_nodes: ["AuthService,RightlyOtpProperties"]
---

# Q: set a general OTP code for test login

## Answer

Local dev OTP is 123456 via OTP_DEV_CODE and VITE_OTP_DEV_CODE. verifyOtp accepts it for any existing user without Mailpit. Confirmed for lawyer.test and customer.test.

## Source Nodes

- AuthService,RightlyOtpProperties