# V.E.S.P.E.R. Core Platform

**Author:** [ChristianPastenC](https://github.com/ChristianPastenC)

[![Console](https://img.shields.io/badge/Console-Netlify-00C7B7?style=for-the-badge&logo=netlify)](https://vesper-console.netlify.app/)
[![Ingestion API](https://img.shields.io/badge/Ingestion_API-Render-46E3B7?style=for-the-badge&logo=render)](https://vesper-ingestion.onrender.com/)
[![Demo Backend](https://img.shields.io/badge/Demo_Backend-Render-46E3B7?style=for-the-badge&logo=render)](https://demo-backend-4puz.onrender.com/)
[![Mobile Demo](https://img.shields.io/badge/Mobile_Demo-Appetize.io-000000?style=for-the-badge&logo=android)](https://appetize.io/app/b_zgnm35x6kvriaoad7ytvw4oamu)
[![Android APK](https://img.shields.io/badge/Android_APK-latest--demo-3DDC84?style=for-the-badge&logo=android)](https://github.com/ChristianPastenC/vesper-platform/releases/tag/latest-demo)
[![Ghost Ledger](https://img.shields.io/npm/v/@vesper-core/ghost-ledger?label=%40vesper-core%2Fghost-ledger&style=for-the-badge&logo=npm)](https://www.npmjs.com/package/@vesper-core/ghost-ledger)

V.E.S.P.E.R. (Volatile Enclave for Secure Payload Encryption & Routing) is a proof-of-concept mobile security platform and monorepo for exploring resilient request handling over unreliable networks. The React Native SDK integrates a native C++ ledger, request signing, volatile queueing, and security telemetry with a Go ingestion service and an Astro administration console.

This project is developed as an academic and research prototype. Its behavior and security properties should be independently validated before production use.

## Live services

| Service | Link |
| --- | --- |
| Console | [vesper-console.netlify.app](https://vesper-console.netlify.app/) |
| Ingestion API | [Swagger UI](https://vesper-ingestion.onrender.com/swagger/index.html) |
| Demo backend | [Swagger UI](https://demo-backend-4puz.onrender.com/swagger/index.html) |
| Mobile demo | [Appetize](https://appetize.io/app/b_zgnm35x6kvriaoad7ytvw4oamu) |
| Ghost Ledger SDK | [npm package](https://www.npmjs.com/package/@vesper-core/ghost-ledger) |

Render services may take 30–60 seconds to respond after inactivity.

## Repository

| Path | Purpose |
| --- | --- |
| [`apps/vesper-console`](./apps/vesper-console) | Astro/React tenant management and telemetry portal |
| [`apps/vesper-ingestion`](./apps/vesper-ingestion) | Go API for tenant management and SDK telemetry |
| [`packages/ghost-ledger`](./packages/ghost-ledger) | C++/TypeScript SDK for mobile clients |
| [`examples/demo-backend`](./examples/demo-backend) | Go API demonstrating request verification |
| [`examples/demo-mobile`](./examples/demo-mobile) | React Native app demonstrating the SDK |
| [`bruno`](./bruno) | Bruno API request collections |
| [`docs`](./docs) | Architecture decisions and security documentation |

## Platform flow

```mermaid
flowchart LR
    Admin[Tenant Admin] -->|Registers and manages keys| Console[Vesper Console]
    App[Demo Mobile App] -->|Uses| SDK[Ghost Ledger SDK]
    SDK -->|Signed request| Backend[Demo Backend]
    SDK -.->|Security telemetry| Ingestion[Ingestion API]
    Console -->|Requests metrics and keys| Ingestion
    Ingestion -->|Provides telemetry| Console
```

The demo mobile app sends signed requests to the sample backend. Ghost Ledger also submits security telemetry to the ingestion API, while the console exposes tenant and metrics operations.

## Run locally

With Docker Compose (recommended for evaluation):

```sh
docker compose up --build
```

Or manually in separate terminals:

```sh
make dev-ingestion
make dev-backend
make dev-console
```

Requirements: Go, Node.js, GNU Make, and Bash. Run each command in a separate terminal. The services listen on ports `8081`, `8080`, and `4000`.

## Test and lint

```sh
npm run test:all
npm run lint:all
```

Native C++ test instructions are in [`packages/ghost-ledger/README.md`](./packages/ghost-ledger/README.md).

## Documentation

- [Documentation index](./docs/README.md)
- [Architecture decisions](./docs/adr)
- [Security documentation](./docs/security)
- [Ghost Ledger memory handling and limitations](./docs/security/memory_handling.md)

## License

V.E.S.P.E.R. is an academic project distributed under the [MIT License](./LICENSE).

Academic use does not imply that the software is certified or production-ready. No warranties are provided; independent security, operational, and legal review is required before real-world use.
