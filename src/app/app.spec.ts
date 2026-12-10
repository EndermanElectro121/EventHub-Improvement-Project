
import '@angular/compiler';
// @vitest-environment jsdom
import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { App } from './app';

describe('App', () => {
  let app: App;

  beforeEach(() => {
    // Создаём объект без запуска Angular DI.
    app = Object.create(App.prototype) as App;
    app.eventPublished = false;
  });

  describe('isEventFull', () => {
    it('повинен повернути true, якщо всі місця зайняті', () => {
      const event = {
        capacity: 20,
        participants: 20
      } as Parameters<App['isEventFull']>[0];

      expect(app.isEventFull(event)).toBe(true);
    });

    it('повинен повернути false, якщо є вільні місця', () => {
      const event = {
        capacity: 20,
        participants: 12
      } as Parameters<App['isEventFull']>[0];

      expect(app.isEventFull(event)).toBe(false);
    });

    it('повинен повернути false при необмеженій місткості', () => {
      const event = {
        capacity: null,
        participants: 500
      } as Parameters<App['isEventFull']>[0];

      expect(app.isEventFull(event)).toBe(false);
    });
  });

  describe('email', () => {
    it('повинен прийняти правильний email', () => {
      const result = app['email']('student@gmail.com');

      expect(result).toBe(true);
    });

    it('повинен відхилити email без @', () => {
      const result = app['email']('studentgmail.com');

      expect(result).toBe(false);
    });

    it('повинен відхилити email без домену', () => {
      const result = app['email']('student@');

      expect(result).toBe(false);
    });
  });

  describe('onEventPublishedChange', () => {
    it('повинен встановити статус Опублікована', () => {
      const input = document.createElement('input');

      input.type = 'checkbox';
      input.checked = true;

      const event = new Event('change');

      Object.defineProperty(event, 'target', {
        value: input
      });

      app.onEventPublishedChange(event);

      expect(app.eventPublished).toBe(true);
    });

    it('повинен встановити статус Не опублікована', () => {
      const input = document.createElement('input');

      input.type = 'checkbox';
      input.checked = false;

      const event = new Event('change');

      Object.defineProperty(event, 'target', {
        value: input
      });

      app.onEventPublishedChange(event);

      expect(app.eventPublished).toBe(false);
    });
  });
});
