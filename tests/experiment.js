import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:8765';

export const options = {
  vus: 3,
  duration: '30s',
  thresholds: {
    'http_req_duration{endpoint:items}': ['p(95)<5000'],
    'http_req_duration{endpoint:report}': ['p(95)<5000'],
  },
};

export default function () {
  const items = http.get(
    `${BASE_URL}/api/items?limit=20&category=books`,
    { tags: { endpoint: 'items' } }
  );

  check(items, {
    'items: HTTP 200': (r) => r.status === 200,
    'items: JSON contains items array': (r) => {
      try {
        return Array.isArray(r.json('items'));
      } catch (_) {
        return false;
      }
    },
  });

  const report = http.get(
    `${BASE_URL}/api/report`,
    { tags: { endpoint: 'report' } }
  );

  check(report, {
    'report: HTTP 200': (r) => r.status === 200,
    'report: JSON contains summary array': (r) => {
      try {
        return Array.isArray(r.json('summary'));
      } catch (_) {
        return false;
      }
    },
  });

  sleep(0.3);
}
