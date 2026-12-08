
import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import type {
  Response
} from 'express';

import {
  updateStatus
} from './event-status.controller.js';

import {
  setEventPublished
} from '../services/event-status.service.js';

vi.mock(
  '../services/event-status.service.js',
  () => ({
    setEventPublished: vi.fn()
  })
);

function createResponse(): Response {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis()
  };

  return res as unknown as Response;
}

function createRequest(
  userId: string | undefined,
  eventId: string,
  published: unknown
): Parameters<typeof updateStatus>[0] {
  return {
    userId,
    params: {
      id: eventId
    },
    body: {
      published
    }
  } as unknown as Parameters<typeof updateStatus>[0];
}

describe('updateStatus', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('повинен успішно змінити статус події', async () => {
    vi.mocked(setEventPublished).mockResolvedValue({
      id: 'event-1',
      published: true
    });

    const req = createRequest(
      'user-1',
      'event-1',
      true
    );

    const res = createResponse();

    await updateStatus(req, res);

    expect(setEventPublished).toHaveBeenCalledWith(
      'user-1',
      'event-1',
      true
    );

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      event: {
        id: 'event-1',
        published: true
      }
    });
  });

  it('повинен повернути 401, якщо користувач не авторизований', async () => {
    const req = createRequest(
      undefined,
      'event-1',
      true
    );

    const res = createResponse();

    await updateStatus(req, res);

    expect(res.status).toHaveBeenCalledWith(401);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Unauthorized'
    });
  });

  it('повинен повернути 400 при некоректному published', async () => {
    const req = createRequest(
      'user-1',
      'event-1',
      'true'
    );

    const res = createResponse();

    await updateStatus(req, res);

    expect(res.status).toHaveBeenCalledWith(400);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'published must be boolean'
    });

    expect(setEventPublished).not.toHaveBeenCalled();
  });

  it('повинен повернути 404, якщо подію не знайдено', async () => {
    vi.mocked(setEventPublished).mockResolvedValue(null);

    const req = createRequest(
      'user-1',
      'event-404',
      true
    );

    const res = createResponse();

    await updateStatus(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });
});
