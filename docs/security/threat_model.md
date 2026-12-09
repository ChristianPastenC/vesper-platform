# Security Overview & Threat Model (STRIDE / OWASP MASVS v2.0)

**Author:** [ChristianPastenC](https://github.com/ChristianPastenC)

This document defines the trust boundaries, Data Flow Diagram (DFD), and STRIDE threat matrix for the V.E.S.P.E.R. reference platform. It is an engineering and academic threat-modeling aid, not a penetration-test report or regulatory compliance certification.

## 1. Data Flow Diagram & Trust Boundaries

```mermaid
flowchart LR
    subgraph TB1["TB-1: Mobile App (Managed JS / Hermes)"]
        App["Demo Mobile App"]
        TS["Ghost Ledger TS Client & DPoP Signer"]
    end

    subgraph TB2["TB-2: Native Enclave (C++20 / JSI)"]
        Queue["VolatileQueue (mlock / VirtualLock + secure_zero)"]
        TelEng["GhostTelemetryEngine (17B mmap ring)"]
    end

    subgraph TB3["TB-3: Untrusted Network"]
        Net(("Public / Cellular / Wi-Fi"))
    end

    subgraph TB4["TB-4: Backend & Ingestion Services (Go / Astro)"]
        Backend["demo-backend (JWT + DPoP + HMAC + Idempotency)"]
        Ingest["vesper-ingestion (API Key + TOFU + Telemetry)"]
        Console["vesper-console (Tenant Admin UI)"]
    end

    App -->|"Plaintext JS objects"| TS
    TS -->|"JSI / Nitro call"| Queue
    Queue -->|"Audit events"| TelEng
    TS -->|"HTTPS + JWT + DPoP + HMAC + Idempotency-Key"| Net
    TelEng -.->|"HTTPS + API Key + Bundle ID + 17B events"| Net
    Net --> Backend
    Net --> Ingest
    Console <-->|"HTTPS + Tenant JWT"| Ingest
```

### Trust Boundaries

* **TB-1 (Mobile JS Runtime):** Managed JavaScript/Hermes environment. Susceptible to runtime hooking (e.g., Frida), heap inspection, and garbage-collector retention of string/JSON copies.
* **TB-2 (Native C++20 Enclave):** `packages/ghost-ledger/cpp/`. Maintains the in-memory SHA-256 hash chain, attempts OS page locking (`mlock`/`VirtualLock`), and invokes `crypto::secure_zero` on deallocation or TTL expiration.
* **TB-3 (Untrusted Network):** Subject to eavesdropping, MITM, packet loss, and replay attacks. Protected via TLS, RFC 9449 DPoP proofs, and HMAC-SHA-256 payload integrity.
* **TB-4 (Backend Services):** `examples/demo-backend`, `apps/vesper-ingestion`, and `apps/vesper-console`. Authoritative enforcement point for authentication, replay protection, and idempotency.

## 2. STRIDE & OWASP MASVS v2.0 Threat Matrix

| ID | STRIDE | MASVS v2.0 | Threat Scenario | Implemented Controls & Code References | Verification | Residual Risk / Known Limitations |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **T-01** | **S**poofing | MASVS-AUTH-1 / NETWORK-1 | Stolen bearer token replayed from another device or origin. | **DPoP (RFC 9449)** ES256 proof binding `htm`, exact `htu` URL, `iat` (±120s), `ath`, and unique `jti` ([dpop_auth.go](../../examples/demo-backend/internal/handler/middleware/dpop_auth.go)). | `dpop_auth_test.go`, `ghost-ledger` DPoP Jest suite. | `usedJTIs` is process-local (`sync.Map`); multi-replica deployments require a shared store. `DPoP-Nonce` is issued but not yet enforced as mandatory. |
| **T-02** | **T**ampering | MASVS-CRYPTO-1 / CODE-4 | Payload altered in transit or queued requests modified in native RAM. | **HMAC-SHA-256** body validation ([hash_validator.go](../../examples/demo-backend/internal/handler/middleware/hash_validator.go)) + **SHA-256 hash chain** in `VolatileQueue` ([VolatileQueue.hpp](../../packages/ghost-ledger/cpp/VolatileQueue.hpp)). | `hash_validator_test.go`, `GhostLedgerTests.cpp`. | Native hash chain detects tampering when `verifyIntegrity()` runs; it is not an external hardware-backed signature. |
| **T-03** | **R**epudiation / Replay | MASVS-NETWORK-1 | Network drop causes client retry; backend processes payment twice. | **Idempotency middleware** with 15-min TTL (`DefaultIdempotencyTTL`) and `Idempotency-Key` header ([idempotency.go](../../examples/demo-backend/internal/handler/middleware/idempotency.go)). | `idempotency_test.go`, `checkout_integration_test.go`. | `RedisIdempotencyStore` currently delegates to in-memory storage; multi-instance deployments need a live Redis backend. |
| **T-04** | **I**nformation Disclosure | MASVS-STORAGE-1 / STORAGE-2 | Pending payment payloads persist on flash NAND or swap/zRAM after app exit or TTL. | **Zero-Disk** policy (RAM-only queue), `mlock`/`VirtualLock`, and `crypto::secure_zero` with compiler barriers ([VolatileQueue.hpp](../../packages/ghost-ledger/cpp/VolatileQueue.hpp), [CryptoUtils.h](../../packages/ghost-ledger/cpp/CryptoUtils.h)). | `MemoryForensicsTests.cpp`, Frida DAST (`demo-mobile-ci.yml`). | `mlock` is best-effort (subject to OS `RLIMIT_MEMLOCK`); JS/Hermes heap and OS crash dumps may still retain transient copies. |
| **T-05** | **D**enial of Service | MASVS-RESILIENCE | Oversized HTTP bodies exhaust backend memory during telemetry ingestion or HMAC validation. | `http.MaxBytesReader` (1 MiB cap) on telemetry and HMAC-validated endpoints + token-bucket rate limiting ([rate_limiter.go](../../examples/demo-backend/internal/handler/middleware/rate_limiter.go)). | `rate_limiter_test.go`, `telemetry_handler_test.go`, `telemetry_stress_test.js` (k6). | Process-local rate limiter; edge/API-gateway rate limiting is still recommended in production. |
| **T-06** | **E**levation / Tampering | MASVS-RESILIENCE-1 / 2 | Dynamic instrumentation (Frida) or rooted device hooks client checks or spoofs telemetry. | Client `DeviceIntegrityGuard` + TOFU `X-Bundle-ID` binding in `vesper-ingestion` ([api_key.go](../../apps/vesper-ingestion/internal/middleware/api_key.go)). | `demo-mobile-ci.yml` (Android 14 + Frida DAST). | Client-side checks can be bypassed on rooted/compromised kernels; telemetry XOR masking is obfuscation, not AEAD. Server-side Play Integrity / App Attest is out of scope. |

## 3. Out of Scope

The project does not provide payment processing, acquirer authorization, production key provisioning, hardware attestation verification, a managed incident-response service, or a certification against PCI DSS, DORA, or other regulatory standards.
