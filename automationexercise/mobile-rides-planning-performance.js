import http from 'k6/http';
import { check, sleep, fail } from 'k6';

const BASE_URL  = __ENV.BASE_URL  || 'https://api.dev.mobiodispatch.com';
const PAGE      = __ENV.PAGE  || '1';
const LIMIT     = __ENV.LIMIT || '10';
const SEARCH    = __ENV.SEARCH || '';
const FILTER    = __ENV.FILTER || 'allbooking';
const VEHICLE_TYPE = __ENV.VEHICLE_TYPE || 'STANDARD,ELECTRIC,EXECUTIVE,CARRIER,LUXURY,EXE_CARRIER,LARGE_CARRIER,MINI_BUS,ELECTRIC_LUXURY,ELECTRIC_PEOPLE_CARRIER,ELECTRIC_EXE_PEOPLE_CARRIER,ELECTRIC_LARGE_PEOPLE_CARRIER';
const AUTH      = __ENV.AUTH_TOKEN || '';   // full JWT
const THINK     = parseFloat(__ENV.THINK || '1');

// Performance thresholds
const THRESHOLDS = {
  'http_req_duration{endpoint:mobile-rides-planning}': ['p(95)<800'],
  'http_req_failed{endpoint:mobile-rides-planning}': ['rate<0.01'],
  'checks{endpoint:mobile-rides-planning}': ['rate>0.99'],
};

// Test scenarios - uncomment the one you want to run
export const options = {
  // High Load Test: ramp from 1 → 100 VUs over 2m, then hold for 1m
  scenarios: {
    high_load_test: {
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

// Stress Test: ramp from 1 → 50 VUs over 2m, then hold for 1m
// scenarios: {
//   stress_test: {
//     executor: 'ramping-vus',
//     startVUs: 1,
//     stages: [
//       { duration: '2m', target: 50 }, // Ramp up to 50 VUs
//       { duration: '1m', target: 50 }, // Hold at 50 VUs
//       { duration: '30s', target: 0 }, // Ramp down to 0 VUs
//     ],
//     gracefulRampDown: '30s',
//   },
// };

// High Load Test: ramp from 1 → 100 VUs over 2m, then hold for 1m
// scenarios: {
//   high_load_test: {
//     executor: 'ramping-vus',
//     startVUs: 1,
//     stages: [
//       { duration: '2m', target: 100 }, // Ramp up to 100 VUs
//       { duration: '1m', target: 100 }, // Hold at 100 VUs
//       { duration: '30s', target: 0 },  // Ramp down to 0 VUs
//     ],
//     gracefulRampDown: '30s',
//   },
// };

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
    `filterText=${encodeURIComponent(FILTER)}`,
    `vehicleType=${encodeURIComponent(VEHICLE_TYPE)}`,
  ].join('&');
  return `${BASE_URL}/api/rides/planning?${q}`;
}

function validateResponse(res, limit) {
  let body;
  try {
    body = res.json();
  } catch {
    return false;
  }

  // Check if response is empty array (valid for mobile API)
  if (Array.isArray(body) && body.length === 0) {
    return true; // Empty array is valid for mobile API
  }

  // Check if response has total (number) and booking (array) structure
  if (typeof body.total === 'number' && Array.isArray(body.booking)) {
    // each booking should have id and bookingStatus
    return body.booking.every(b =>
      typeof b.id === 'string' &&
      typeof b.bookingStatus === 'string'
    );
  }

  // If it's a different structure, log it for debugging
  console.log('Unexpected response structure:', JSON.stringify(body).slice(0, 200));
  return false;
}

export default function () {
  const url = buildURL();
  const res = http.get(url, { headers: headers(), tags: { endpoint: 'mobile-rides-planning' } });

  const ok = check(res, {
    'status is 200': (r) => r.status === 200,
    'response is valid JSON': (r) => r.status === 200 && validateResponse(r, LIMIT),
  }, { endpoint: 'mobile-rides-planning' });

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
  const testName = 'mobile-rides-planning';
  
  return {
    [`results/${testName}-${timestamp}.json`]: JSON.stringify(data, null, 2),
    'stdout': JSON.stringify(data, null, 2),
  };
}
