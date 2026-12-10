
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 100 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
  },
};

const FRONTEND_URL = 'http://localhost:4200';
const API_URL = 'http://localhost:3000/api';

export default function () {
  // 1. Пользователь открывает главную страницу EventHub
  const homepage = http.get(FRONTEND_URL);

  check(homepage, {
    'Homepage status is 200': (r) => r.status === 200,
  });

  // 2. Пользователь загружает публичные мероприятия
  const events = http.get(`${API_URL}/events/public`);

  check(events, {
    'Events API status is 200': (r) => r.status === 200,
  });

  sleep(1);
}
