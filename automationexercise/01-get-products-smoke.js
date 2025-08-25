import http from 'k6/http';
import { check, sleep, fail } from 'k6';

const BASE_URL  = __ENV.BASE_URL  || 'https://api.dev.mobiodispatch.com';
const PAGE      = __ENV.PAGE  || '1';
const LIMIT     = __ENV.LIMIT || '10';
const SEARCH    = __ENV.SEARCH || '';
const AUTH      = __ENV.AUTH_TOKEN || '';   // full JWT
const THINK     = parseFloat(__ENV.THINK || '1');

export const options = {
  vus: 1,
  duration: '10s',
  thresholds: {
    'http_req_failed{endpoint:rides-planning}': ['rate<0.01'],
    'checks{endpoint:rides-planning}': ['rate>0.99'],
  },
};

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
