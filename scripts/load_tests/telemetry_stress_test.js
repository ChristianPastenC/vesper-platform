import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: Number(__ENV.VUS || 50),
  duration: __ENV.DURATION || '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<250'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8081';
const API_KEY = __ENV.API_KEY || 'vesper-dev-api-key';
const BUNDLE_ID = __ENV.BUNDLE_ID || 'com.vesper.app';

export default function () {
  const url = `${BASE_URL}/api/v1/support/telemetry/`;

  // 17-byte binary telemetry payload:
  // 1 byte eventType + 8 bytes uint64 timestamp (LE) + 8 bytes float64 value (LE)
  const buffer = new ArrayBuffer(17);
  const view = new DataView(buffer);

  view.setUint8(0, 1); // ZEROIZATION_TRIGGERED
  view.setBigUint64(1, BigInt(Date.now()), true);
  view.setFloat64(9, 42.5, true);

  const params = {
    headers: {
      'Content-Type': 'application/octet-stream',
      'X-Vesper-API-Key': API_KEY,
      'X-Bundle-ID': BUNDLE_ID,
      'X-Vesper-Start-Index': '0',
    },
  };

  const res = http.post(url, buffer, params);

  check(res, {
    'is status 202': (r) => r.status === 202,
  });

  sleep(1);
}
