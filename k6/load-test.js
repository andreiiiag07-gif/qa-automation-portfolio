import http from 'k6/http';
import { check, group, sleep } from 'k6';

/**
 * Small-scale load test against QuickPizza (https://quickpizza.grafana.com),
 * the public demo app provided by Grafana for k6 practice.
 *
 * Load profile: ramp up to 5 virtual users, hold, ramp down (about 1 minute).
 * The test fails if the thresholds below are not met.
 */
const BASE_URL = __ENV.BASE_URL || 'https://quickpizza.grafana.com';

export const options = {
  stages: [
    { duration: '15s', target: 5 },
    { duration: '30s', target: 5 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'], // less than 1% failed requests
    http_req_duration: ['p(95)<800'], // 95% of requests under 800 ms
    checks: ['rate>0.99'],
  },
};

export default function () {
  group('home page', () => {
    const res = http.get(`${BASE_URL}/`, { tags: { name: 'home' } });
    check(res, {
      'home: status is 200': (r) => r.status === 200,
    });
  });

  group('post API', () => {
    const payload = JSON.stringify({ name: 'k6', surname: 'tester' });
    const res = http.post(`${BASE_URL}/api/post`, payload, {
      headers: { 'Content-Type': 'application/json' },
      tags: { name: 'api_post' },
    });
    check(res, {
      'api: status is 200': (r) => r.status === 200,
    });
  });

  sleep(1);
}
