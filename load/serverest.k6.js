// Load test for the ServeRest read and login flow.
// Run: k6 run load/serverest.k6.js   (API_BASE_URL defaults to http://localhost:3333)
import http from 'k6/http';
import { check, group, sleep } from 'k6';

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:3333';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const options = {
  scenarios: {
    browsing: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '15s', target: 20 }, // ramp up
        { duration: '30s', target: 20 }, // steady load
        { duration: '10s', target: 0 }, // ramp down
      ],
    },
  },
  // The run fails (non-zero exit) if any service-level goal is missed.
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
    'http_req_duration{name:login}': ['p(95)<800'],
    checks: ['rate>0.99'],
  },
};

// Runs once: creates the user and product the virtual users will need.
export function setup() {
  const stamp = Date.now();
  const admin = { nome: 'Load Admin', email: `load.${stamp}@example.com`, password: 'Senha@123', administrador: 'true' };
  http.post(`${BASE_URL}/usuarios`, JSON.stringify(admin), { headers: JSON_HEADERS });

  const login = http.post(`${BASE_URL}/login`, JSON.stringify({ email: admin.email, password: admin.password }), {
    headers: JSON_HEADERS,
  });
  const token = login.json('authorization');

  const product = http.post(
    `${BASE_URL}/produtos`,
    JSON.stringify({ nome: `Load produto ${stamp}`, preco: 100, descricao: 'k6', quantidade: 1000 }),
    { headers: { ...JSON_HEADERS, Authorization: token } },
  );

  return { email: admin.email, password: admin.password, productId: product.json('_id') };
}

export default function (data) {
  group('browse catalog', () => {
    const list = http.get(`${BASE_URL}/produtos`, { tags: { name: 'list products' } });
    check(list, {
      'list: status 200': (r) => r.status === 200,
      'list: has products': (r) => r.json('quantidade') > 0,
    });

    const detail = http.get(`${BASE_URL}/produtos/${data.productId}`, { tags: { name: 'product detail' } });
    check(detail, { 'detail: status 200': (r) => r.status === 200 });
  });

  group('login', () => {
    const res = http.post(`${BASE_URL}/login`, JSON.stringify({ email: data.email, password: data.password }), {
      headers: JSON_HEADERS,
      tags: { name: 'login' },
    });
    check(res, {
      'login: status 200': (r) => r.status === 200,
      'login: returns Bearer token': (r) => String(r.json('authorization')).startsWith('Bearer '),
    });
  });

  sleep(1); // think time between iterations
}
