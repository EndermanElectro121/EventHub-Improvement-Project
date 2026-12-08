import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import prisma from '../config/database.js';

import {
  setEventPublished
} from './event-status.service.js';


vi.mock('../config/database.js', () => ({
  default: {
    $executeRaw: vi.fn(),
    $queryRaw: vi.fn()
  }
}));


describe('setEventPublished', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });


  it('повинен опублікувати подію', async () => {

    vi.mocked(prisma.$executeRaw)
      .mockResolvedValue(1);

    vi.mocked(prisma.$queryRaw)
      .mockResolvedValue([
        {
          id: 'event-1',
          published: true
        }
      ]);


    const result =
      await setEventPublished(
        'user-1',
        'event-1',
        true
      );


    expect(result).toEqual({
      id: 'event-1',
      published: true
    });

    expect(prisma.$executeRaw)
      .toHaveBeenCalledTimes(1);

    expect(prisma.$queryRaw)
      .toHaveBeenCalledTimes(1);
  });


  it('повинен зняти подію з публікації', async () => {

    vi.mocked(prisma.$executeRaw)
      .mockResolvedValue(1);

    vi.mocked(prisma.$queryRaw)
      .mockResolvedValue([
        {
          id: 'event-1',
          published: false
        }
      ]);


    const result =
      await setEventPublished(
        'user-1',
        'event-1',
        false
      );


    expect(result).toEqual({
      id: 'event-1',
      published: false
    });
  });


  it('повинен повернути null, якщо подію не знайдено', async () => {

    vi.mocked(prisma.$executeRaw)
      .mockResolvedValue(0);


    const result =
      await setEventPublished(
        'user-1',
        'wrong-id',
        true
      );


    expect(result).toBeNull();

    expect(prisma.$queryRaw)
      .not.toHaveBeenCalled();
  });

});
