# Demo Mobile App (`demo-mobile`)

**Author:** [ChristianPastenC](https://github.com/ChristianPastenC)

[![CI](https://github.com/ChristianPastenC/vesper-platform/actions/workflows/demo-mobile-ci.yml/badge.svg)](https://github.com/ChristianPastenC/vesper-platform/actions/workflows/demo-mobile-ci.yml)

> [!WARNING]  
> **THIS IS A SAMPLE APPLICATION.**  
> This mobile app is **not** a production-ready application. It is an example of integrating `@vesper-core/ghost-ledger` with React Native.

This React Native mobile application is a Vesper platform demo. It simulates an e-commerce flow in which users can browse a catalog, authenticate, and submit payment requests; it is not evidence of production-grade security.

---

## Architecture & Data Flow

The app is built using React Native. `ghost-ledger` uses native JSI bindings for its C++ queue engine where available; DPoP signing and other cryptographic operations use the configured JavaScript crypto provider. This is not a hardware enclave.

```mermaid
sequenceDiagram
    participant User
    participant RN as React Native (JS)
    participant JSI as Ghost Ledger (C++)
    participant Backend as Demo Backend (Go)

    User->>RN: Initiates Checkout
    RN->>RN: Generate DPoP proof using configured crypto provider
    RN->>Backend: POST /api/v1/checkout/... with DPoP proof
    Backend-->>RN: Process request and return response
    RN-->>User: Checkout Complete
```

<details>
<summary><strong>View Directory Structure</strong></summary>

| Directory | Description |
| :--- | :--- |
| **`src/features/`** | Contains domain-specific modules such as `auth`, `catalog`, and `payment`. Each module houses its own React components and custom hooks (e.g., `useGhostCheckout.ts`). |
| **`src/providers/`** | Global context providers. This includes the `GhostClientContext.tsx` which initializes and exposes the `GhostClientCore` singleton globally to the app. |
| **`android/` & `ios/`** | The native projects configured to link the C++ static ledger engine seamlessly during the build process. |
| **`scripts/`** | Contains utilities such as `frida_dast_test.py`, which exercises selected instrumentation scenarios in CI. |

</details>

---

## Available Commands

This project includes a comprehensive set of scripts in its `package.json` to handle everything from development to native compilation and testing. 

### Run & Development
| Command | Description |
| :--- | :--- |
| `yarn start` | Starts the Metro Bundler (port 8082). |
| `yarn start:clear` | Starts the Metro Bundler and resets the cache. |
| `yarn android` | Builds and runs the app on an Android emulator/device. |
| `yarn ios` | Builds and runs the app on an iOS simulator. |

### Testing & Code Quality
| Command | Description |
| :--- | :--- |
| `yarn test` | Runs the Jest test suite. |
| `yarn test:coverage` | Runs Jest and collects test coverage. |
| `yarn report` | Generates HTML/text reports for test coverage and ESLint. |
| `yarn test:check` | Executes custom validation script (`scripts/check_tests.js`). |
| `yarn lint` | Runs ESLint on TypeScript files. |
| `yarn lint:fix` | Automatically fixes ESLint errors. |
| `yarn format` | Formats code using Prettier. |

### Native iOS & Android Management
| Command | Description |
| :--- | :--- |
| `yarn nitro` | Executes `react-native nitrogen` for nitro modules. |
| `yarn android:clean` | Runs `gradlew clean` to wipe Android build artifacts. |
| `yarn android:studio` | Displays instructions for opening the project in Android Studio. |
| `yarn ios:pod` | Runs `pod install` in the `ios/` directory. |
| `yarn ios:clean` | Completely removes Pods, `Podfile.lock`, and builds, then reinstalls. |
| `yarn ios:xcode` | Opens the iOS workspace directly in Xcode. |
| `yarn clean:all` | Runs `start:clear` and then `android:clean` sequentially. |

---

## Security Testing & CI/CD Pipeline

The app's CI workflow is defined in `.github/workflows/demo-mobile-ci.yml`.

### The Pipeline Workflow
On pushes and pull requests that match its path filters, the workflow lints the project and runs Jest. It also builds protected and unprotected Android APKs, then runs the Frida-based test/report workflow against them. The workflow does not run Prettier or collect coverage.

### Frida instrumentation checks and limitations
The Python script uses **Frida** to exercise instrumentation and selected ledger/telemetry flows in the Android emulator. Its memory-scan signal can be noisy and the workflow report is not proof of general tamper resistance; the CI comments in the script describe its limitations. The current workflow does not run the Frida DAST job on iOS.
