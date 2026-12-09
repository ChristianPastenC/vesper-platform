# Vesper Ingestion API (`vesper-ingestion`)

**Author:** [ChristianPastenC](https://github.com/ChristianPastenC)

> [!NOTE]
> **Context:** This service provides tenant and API-key management for the Vesper Developer Platform and accepts telemetry events from mobile apps.

[![Ingestion API Deployment](https://img.shields.io/badge/Live_Deployment-Render-46E3B7?style=for-the-badge&logo=render)](https://vesper-ingestion.onrender.com/)

This **Go** service provides tenant and API-key endpoints for the Vesper Developer Platform and accepts telemetry from mobile SDKs.

## Live Environment

The production build of this API is continuously deployed on Render (note: on free-tier hosting, the first request after inactivity may experience a brief **Cold Start**—a short wake-up pause while the server spins back up). You can interact with the live Swagger documentation here:
**[https://vesper-ingestion.onrender.com/swagger/index.html](https://vesper-ingestion.onrender.com/swagger/index.html)**

---

## Architecture & Features

This service handles JSON requests from the B2B web console and binary telemetry records from mobile clients.

### Telemetry Pipeline (Binary vs Text)

- **B2B endpoints (`/api/v1/b2b`)**: JSON endpoints used by the Console for tenant registration, API-key management, and metrics. These routes pass through `LogSanitizer`; the current implementation restores the original request body before the handler, so it must not be treated as a PII-redaction or logging control.
- **Binary telemetry (`/api/v1/support/telemetry`)**: Accepts a stream of 17-byte event records (type, little-endian timestamp, and little-endian `float64`). The handler accepts plaintext records; XOR decryption is applied only when both session-key and IV headers are supplied. XOR is not encryption suitable for protecting data in transit.

### Persistence & Exporting

- **Embedded SQLite**: Uses the database at `DB_PATH` (default `telemetry.db`) for tenants, API keys, and metrics. Persistence depends on the underlying filesystem; an ephemeral hosting filesystem may lose the file when its instance is replaced.
- **OpenTelemetry Export**: At startup, it attempts to connect to an external OpenTelemetry collector. If unavailable, it gracefully degrades to a `NoopForwarder` and stores events locally in SQLite only.

```mermaid
sequenceDiagram
    participant Console as Vesper Console (Astro)
    participant SDK as Mobile C++ SDK
    participant API as Ingestion API (Go)
    participant SQLite as Embedded SQLite
    participant OTel as OpenTelemetry Collector

    Console->>API: GET /api/v1/b2b/metrics (JSON)
    API-->>Console: Return chart data

    SDK->>API: POST /api/v1/support/telemetry (17-byte records)
    Note over API: Optional XOR decoding requires session-key and IV headers
    API->>API: Parse binary records
    API->>SQLite: Store metric records
    opt If OpenTelemetry is connected
        API->>OTel: Export gRPC Metrics
    end
```

---

## Security & Reliability Features

1. **API-key validation**: The telemetry endpoint requires valid `X-Vesper-API-Key` and `X-Bundle-ID` headers. The middleware checks the key against SQLite and binds an unbound key to the first bundle ID it receives.
2. **CORS**: The default policy includes local development origins, the Vesper Console, and HTTPS Netlify preview hosts. Set `ALLOWED_ORIGINS` to a comma-separated origin list for a deployment; `*` allows any origin.

---

## Environment Variables

The server relies on the following environment variables:

| Variable | Description |
| :--- | :--- |
| `JWT_SECRET` | **Required.** Must be at least 32 characters long. Used to sign and validate HS256 JWT sessions for tenant accounts. The server panics on startup if it is missing or shorter than 32 characters. |
| `DB_PATH` | **Optional.** Path to the SQLite database file. Defaults to `telemetry.db`. |
| `ALLOWED_ORIGINS` | **Optional.** Comma-separated CORS origins; `*` allows any origin. If unset, the server allows configured local development origins, the Vesper Netlify console, and HTTPS Netlify preview hosts. |

---

## Local Development & Commands

The module declares **Go 1.26.3** in `go.mod`.

### Run & Build
| Command | Description |
| :--- | :--- |
| `go mod tidy` | Reconciles `go.mod` and `go.sum` with imports; it may modify those files. |
| `go run ./cmd/server` | Starts the local development server on port `8081`. |
| `go build -o bin/server ./cmd/server` | Compiles the server into an executable binary. |

> [!TIP]
> The server will start on port `8081` (not `8080`) to avoid port collisions with the E-Commerce `demo-backend`.

### Database Management CLI
| Command | Description |
| :--- | :--- |
| `go run ./cmd/cli clean-db` | Deletes records from the `metrics`, `api_keys`, and `tenants` SQLite tables. The server may recreate its demo seed data on startup. |

### Documentation
| Command | Description |
| :--- | :--- |
| `swag init -g cmd/server/main.go` | Generates the Swagger OpenAPI documentation. |
