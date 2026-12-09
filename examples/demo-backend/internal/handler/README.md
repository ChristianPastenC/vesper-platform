# Handler Layer (`internal/handler`)

**Author:** [ChristianPastenC](https://github.com/ChristianPastenC)

The transport and presentation layer of the API.

## Purpose
Responsible for exposing HTTP endpoints, parsing incoming requests, managing the router, and enforcing HTTP-level security.

## Structure & Files

### `http/`
Contains all REST route handlers and the central router.

<details>
<summary><strong>View HTTP Handlers</strong></summary>

| File | Description |
| :--- | :--- |
| **`router.go`** | The central `chi` Router configuration that wires all endpoints, handlers, and middlewares together. Exposes the Swagger UI. |
| **`auth_handler.go`** | Endpoints for user registration, login, and token refreshing. |
| **`catalog_handler.go`** | Endpoints for retrieving product catalog data. |
| **`dev_handler.go`** | Development endpoints for simulating or testing specific logic. |
| **`orders_handler.go`** | Endpoints for fetching user orders. |
| **`payment_handler.go`** | Endpoints for processing online payments and syncing offline transactions. |
| **`profile_handler.go`** | Endpoints for fetching and updating user profiles. |
| **`stores_handler.go`** | Endpoints for store locations. |
| **`helpers.go`** | Utility functions for consistent JSON serialization and HTTP error formatting. |
| **`checkout_integration_test.go`** | Integration tests that simulate the full checkout flow including DPoP generation. |

</details>

### `middleware/`
Contains HTTP middleware for authentication, request validation, CORS, idempotency, logging, and rate limiting.

<details>
<summary><strong>View Middlewares</strong></summary>

| File | Description |
| :--- | :--- |
| **`cors.go`** | Global CORS configuration allowing specific security headers. |
| **`dpop_auth.go`** | Validates ECDSA DPoP signatures to prevent token theft. |
| **`hash_validator.go`** | Validates the `X-Vesper-Hash` header using HMAC-SHA256 to ensure payload integrity. |
| **`idempotency.go`** | Deduplicates matching checkout requests in a process-local memory store when the idempotency header and ledger hash are present. |
| **`jwt_auth.go`** | Validates JWT structure, claims, and expiration. |
| **`rate_limiter.go`** | Applies per-IP request-rate and burst limits to selected routes. It is not a general DDoS mitigation control. |

</details>
