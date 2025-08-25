import http from 'k6/http';
import { check, sleep, fail } from 'k6';

const BASE_URL  = __ENV.BASE_URL  || 'https://api.dev.mobiodispatch.com';
const PAGE      = __ENV.PAGE  || '1';
const LIMIT     = __ENV.LIMIT || '10';
const SEARCH    = __ENV.SEARCH || '';
const AUTH      = __ENV.AUTH_TOKEN || '';   // full JWT
const THINK     = parseFloat(__ENV.THINK || '1');

// Performance thresholds
const THRESHOLDS = {
  'http_req_duration{endpoint:rides-planning}': ['p(95)<800'],
  'http_req_failed{endpoint:rides-planning}': ['rate<0.01'],
  'checks{endpoint:rides-planning}': ['rate>0.99'],
};

// Test scenarios - uncomment the one you want to run
export const options = {
  // Stress Test: ramp from 1 → 100 VUs over 2m, then hold for 1m
  scenarios: {
    stress_test: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '2m', target: 100 }, // Ramp up to 100 VUs
        { duration: '1m', target: 100 }, // Hold at 100 VUs
        { duration: '30s', target: 0 },  // Ramp down to 0 VUs
      ],
      gracefulRampDown: '30s',
    },
  },
  thresholds: THRESHOLDS,
};

// Stress Test: ramp from 1 → 100 VUs over 2m, then hold for 1m
// scenarios: {
//   stress_test: {
//     executor: 'ramping-vus',
//     startVUs: 1,
//     stages: [
//       { duration: '2m', target: 100 }, // Ramp up to 100 VUs
//       { duration: '1m', target: 100 }, // Hold at 100 VUs
//       { duration: '30s', target: 0 },  // Ramp down to 0 VUs
//     ],
//     gracefulRampDown: '30s',
//   },
// },

// Soak Test: keep 5 VUs steady for 30m
// scenarios: {
//   soak_test: {
//     executor: 'constant-vus',
//     vus: 5,
//     duration: '30m',
//   },
// },

function headers() {
  const h = { Accept: 'application/json' };
  if (AUTH) h['Authorization'] = `Bearer ${AUTH}`;
  return h;
}

function buildURL() {
  const q = [
    `page=${encodeURIComponent(PAGE)}`,
    `limit=${encodeURIComponent(LIMIT)}`,
    `searchText=${encodeURIComponent(SEARCH)}`,
  ].join('&');
  return `${BASE_URL}/api/rides/planning/?${q}`;
}

function validateResponse(res, limit) {
  let body;
  try {
    body = res.json();
  } catch {
    return false;
  }

  // must have total (number) and booking (array)
  if (typeof body.total !== 'number') return false;
  if (!Array.isArray(body.booking)) return false;

  // each booking should have id and bookingStatus
  return body.booking.every(b =>
    typeof b.id === 'string' &&
    typeof b.bookingStatus === 'string'
  );
}

export default function () {
  const url = buildURL();
  const res = http.get(url, { headers: headers(), tags: { endpoint: 'rides-planning' } });

  const ok = check(res, {
    'status is 200': (r) => r.status === 200,
    'response has total + booking array': (r) => r.status === 200 && validateResponse(r, LIMIT),
  }, { endpoint: 'rides-planning' });

  if (!ok) {
    console.warn('Fail snapshot:', {
      status: res.status,
      body: String(res.body).slice(0, 300),
    });
  }

  sleep(THINK);
}

export function handleSummary(data) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const testName = 'rides-planning';
  
  return {
    [`results/${testName}-${timestamp}.json`]: JSON.stringify(data, null, 2),
    'stdout': JSON.stringify(data, null, 2),
  };
}
