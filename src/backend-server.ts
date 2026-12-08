import cors from 'cors';
import express, { Request, Response } from 'express';
import fs from 'fs-extra';
//import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
const app = express();
const port = 3000;
const ROOT = path.join(process.cwd(), 'users');
//const upload = multer({ storage: multer.memoryStorage() });
let isStarted = false;
type UserData = {
  name: string;
  email: string;
  password: string;
  createdAt: string;
};
type EventData = {
  id: string,
  event_name: string,
  event_start_time: string,
  event_end_time: string,
  capacity: number | null
}
type RegistrationData = {
  user: string;
  name: string;
  email: string;
  phone: string;
  comment: string;
  registeredAt: string;
}
type ReviewData = {
  user: string,
  rating: number,
  comment: string
}
function sanitizeSegment(value: string): string {
  return value
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '_')
    .replace(/\.+$/g, '')
    .replace(/^\.+/g, '') || 'untitled';
}
function readJsonFile<T>(filePath: string, fallback: T): T {
  if (!fs.existsSync(filePath)) return fallback;

  try {
    return fs.readJsonSync(filePath) as T;
  } catch {
    return fallback;
  }
}
function ensureInsideRoot(targetPath: string): void {
  const resolvedRoot = path.resolve(ROOT);
  const resolvedTarget = path.resolve(targetPath);

  if (!resolvedTarget.startsWith(resolvedRoot)) {
    throw new Error('Invalid path');
  }
}
function userDir(user: string): string {
  const dir = path.join(ROOT, sanitizeSegment(user));
  ensureInsideRoot(dir);
  return dir;
}
function eventDir(user: string, event_name: string): string {
  const dir = path.join(ROOT, sanitizeSegment(user), 'events', sanitizeSegment(event_name))
  ensureInsideRoot(dir)
  return dir;
}
function getAllUsers(): UserData[] {
  if (!fs.existsSync(ROOT)) return [];

  return fs.readdirSync(ROOT)
    .map((folder) => path.join(ROOT, folder, 'data.json'))
    .filter((filePath) => fs.existsSync(filePath))
    .map((filePath) => readJsonFile<UserData | null>(filePath, null))
    .filter((user): user is UserData => Boolean(user));
}
function getAllEvents(): EventData[] {
  if (!fs.existsSync(ROOT)) return [];
  const events: EventData[] = [];
  for (const userFolder of fs.readdirSync(ROOT)) {
    const eventsPath = path.join(ROOT, userFolder, 'events')
    if (!fs.existsSync(eventsPath)) continue;
    for (const eventFolder of fs.readdirSync(eventsPath)) {
      const metaPath = path.join(eventsPath, eventFolder, "meta.json");
      if (!fs.existsSync(metaPath)) continue;
      const event = readJsonFile<EventData | null>(metaPath, null);
      if (event) {
        events.push(event);
      }
    }
  }
  return events;
}
function ensureUserFolders(user: string): void {
  fs.ensureDirSync(userDir(user))
}
function writeJsonFile(filePath: string, data: unknown): void {
  fs.ensureDirSync(path.dirname(filePath));
  fs.writeJsonSync(filePath, data, { spaces: 2 });
}
function userDataPath(user: string): string {
  return path.join(userDir(user), 'data.json');
}
function handleError(res: Response, error: unknown, fallbackMessage: string): Response {
  const message = error instanceof Error ? error.message : fallbackMessage;
  console.error(message, error);
  return res.status(500).json({ success: false, error: message });
}
function eventMetaPath(user: string, event_name: string): string {
  return path.join(eventDir(user, event_name), 'meta.json');
}
function writeEventMeta(
    user: string,
    eventName: string,
    meta: EventData
): void {
  writeJsonFile(eventMetaPath(user, eventName), meta);
}
function findEventById(id: string): {
  event: EventData;
  user: string;
} | null {
  if (!fs.existsSync(ROOT)) return null;
  for (const userFolder of fs.readdirSync(ROOT)) {
    const eventsPath = path.join(ROOT, userFolder, 'events')
    if (!fs.existsSync(eventsPath)) continue;
    for (const eventFolder of fs.readdirSync(eventsPath)) {
      const metaPath = path.join(eventsPath, eventFolder, "meta.json");
      if (!fs.existsSync(metaPath)) continue;
      const event = readJsonFile<EventData | null>(metaPath, null)
      if (event && event.id === id) {
        return {
          event,
          user: userFolder
        }
      }
    }
  }
  return null;
}
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`;
}
function verifyPassword(password: string, storedPassword: string): boolean {
  const [salt, storedHash] = storedPassword.split(':')
  if (!salt || !storedHash) {
    return false;
  }
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(storedHash, 'hex'))
}
function validateName(name: string): boolean {
  return name.length >= 2 && name.length <= 50;
}
function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function validatePassword(password: string): boolean {
  return password.length >= 6 && password.length <= 100;
}
function validateEventName(name: string): boolean {
  return name.length >= 2 && name.length <= 100;
}
function validateDateTime(value: string): boolean {
  return !Number.isNaN(Date.parse(value))
}
function findUserByEmail(email: string): UserData | null {
  return getAllUsers().find(
    user => user.email === email
  ) || null;
}
app.use(cors({ origin: ['http://localhost:4200', 'http://127.0.0.1:4200'] }));
app.use(express.json({ limit: '25mb' }));
//app.use('/users', express.static(ROOT));
app.post('/api/register', (req: Request, res: Response) => {
  try {
    const name = sanitizeSegment(String(req.body.name || ''));
    const email = String(req.body.email || '').trim();
    const password = String(req.body.password || '');
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Missing name, email or password'});
    }
    if (!validateName(name)) {
      return res.status(400).json({
        success: false,
        error: 'Name must contain from 2 to 50 characters'
      });
    }
    if (!validatePassword(password)) {
      return res.status(400).json({
        success: false,
        error: 'Password must contain from 6 to 100 characters'
      });
    }
    if (!validateEmail(email)) {
      return res.status(400).json({ success: false, error: 'Invalid email'});
    }
    const existingEmail = getAllUsers().find((user) => user.email === email);
    if (existingEmail) {
      return res.status(409).json({ success: false, error: 'This email is already registered. Please log in.' });
    }
    ensureUserFolders(name);
    const data: UserData = {
      name,
      email,
      password: hashPassword(password),
      createdAt: new Date().toISOString()
    };
    writeJsonFile(userDataPath(name), data);
    return res.json({
      success: true,
      user: {
        name,
        email
      }
    });
  } catch (error) {
    return handleError(res, error, 'Registration failed');
  }
});
app.post('/api/login', (req: Request, res: Response) => {
  try {
    const email = String(req.body.email || '').trim();
    const password = String(req.body.password || '');
    const user = getAllUsers().find((item) => item.email === email && verifyPassword(password, item.password));
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }
    ensureUserFolders(user.name);

    return res.json({
      success: true,
      user: {
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    return handleError(res, error, 'Login failed');
  }
});
app.post('/api/events', (req: Request, res: Response) => {
  try {
    const id =
      String(req.body.id || '').trim();

    const rawUser =
      String(req.body.user || '').trim();

    const event_name =
      String(req.body.event_name || '').trim();

    const event_start_time =
      String(req.body.event_start_time || '').trim();

    const event_end_time =
      String(req.body.event_end_time || '').trim();

    const capacityValue =
      req.body.capacity;

    if (
      !id ||
      !rawUser ||
      !event_name ||
      !event_start_time ||
      !event_end_time
    ) {
      return res.status(400).json({
        success: false,
        error:
          'Missing id, user, event_name, event_start_time or event_end_time'
      });
    }

    if (!validateEventName(event_name)) {
      return res.status(400).json({
        success: false,
        error:
          'Event name must contain from 2 to 100 characters'
      });
    }

    if (
      !validateDateTime(event_start_time) ||
      !validateDateTime(event_end_time)
    ) {
      return res.status(400).json({
        success: false,
        error:
          'Invalid event date or time'
      });
    }

    if (
      new Date(event_end_time) <=
      new Date(event_start_time)
    ) {
      return res.status(400).json({
        success: false,
        error:
          'Event end time must be after start time'
      });
    }

    let capacity: number | null = null;

    if (
      capacityValue !== null &&
      capacityValue !== undefined &&
      capacityValue !== ''
    ) {
      capacity = Number(capacityValue);

      if (
        !Number.isInteger(capacity) ||
        capacity < 1
      ) {
        return res.status(400).json({
          success: false,
          error:
            'Capacity must be a positive integer'
        });
      }
    }

    const userData =
      findUserByEmail(rawUser);

    if (!userData) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const user =
      sanitizeSegment(userData.name);

    const dir =
      eventDir(
        user,
        event_name
      );

    if (fs.existsSync(dir)) {
      return res.status(409).json({
        success: false,
        error:
          'Event with this name already exists'
      });
    }

    fs.ensureDirSync(dir);

    const event: EventData = {
      id,
      event_name,
      event_start_time,
      event_end_time,
      capacity
    };

    writeEventMeta(
      user,
      event_name,
      event
    );

    return res.json({
      success: true,
      event
    });

  } catch (error) {

    return handleError(
      res,
      error,
      'Create event failed'
    );
  }
});
app.post('/api/events/:id/register', (req: Request, res: Response) => {
  try {

    const id =
      String(
        req.params['id'] || ''
      ).trim();

    const rawUser =
      String(
        req.body.user || ''
      ).trim();

    const name =
      String(
        req.body.name || ''
      ).trim();

    const email =
      String(
        req.body.email || ''
      ).trim();

    const phone =
      String(
        req.body.phone || ''
      ).trim();

    const comment =
      String(
        req.body.comment || ''
      ).trim();

    if (!id || !rawUser) {
      return res.status(400).json({
        success: false,
        error: 'Missing event id or user'
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Name is required'
      });
    }

    if (!email || !validateEmail(email)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email'
      });
    }

    const userData =
      findUserByEmail(rawUser);

    if (!userData) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const user =
      sanitizeSegment(userData.name);

    const foundEvent =
      findEventById(id);

    if (!foundEvent) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }

    const eventDirPath =
      eventDir(
        foundEvent.user,
        foundEvent.event.event_name
      );

    const registrationsPath =
      path.join(
        eventDirPath,
        'registrations.json'
      );

    const registrations =
      readJsonFile<RegistrationData[]>(
        registrationsPath,
        []
      );

    const alreadyRegistered =
      registrations.some(
        registration =>
          registration.user === user
      );

    if (alreadyRegistered) {
      return res.status(409).json({
        success: false,
        error:
          'User is already registered for this event'
      });
    }

    if (
      foundEvent.event.capacity !== null &&
      registrations.length >=
      foundEvent.event.capacity
    ) {
      return res.status(409).json({
        success: false,
        error: 'Event is full'
      });
    }

    const registration: RegistrationData = {
      user,
      name,
      email,
      phone,
      comment,
      registeredAt:
        new Date().toISOString()
    };

    registrations.push(
      registration
    );

    writeJsonFile(
      registrationsPath,
      registrations
    );

    return res.json({
      success: true,
      message:
        'Successfully registered for the event',
      event:
        foundEvent.event,
      registration
    });

  } catch (error) {

    return handleError(
      res,
      error,
      'Event registration failed'
    );
  }
});
app.post('/api/events/:id/reviews', (req: Request, res: Response) => {
  try {
    const id = String(req.params['id'] || '').trim();
    const rawUser = String(req.body.user || '').trim();
    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || '').trim();
    if (comment.length > 500) {
      return res.status(400).json({
         success: false,
         error: 'Comment must not exceed 500 characters'
      })
    }
    if (!comment) {
      return res.status(400).json({
         success: false,
         error: 'Comment is required'
      })
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
         success: false,
         error: "Rating must be an integer from 1 to 5"
      })
    }
    if (!id || !rawUser) {
      return res.status(400).json({
        success: false,
        error: 'Missing event id or user'
      })
    }
    const user = sanitizeSegment(rawUser)
    const foundEvent = findEventById(id);
    if (!foundEvent) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      })
    }
    const eventEnd =
      new Date(foundEvent.event.event_end_time);

    if (eventEnd > new Date()) {
      return res.status(400).json({
        success: false,
        error: 'Reviews are available only after the event has ended'
      })
    }
    const userDataPath = path.join(ROOT, user, 'data.json');
    if (!fs.existsSync(userDataPath)) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      })
    }
    const eventDirPath = eventDir(foundEvent.user, foundEvent.event.event_name);
    const reviewsPath = path.join(eventDirPath, 'reviews.json')
    const reviews = readJsonFile<ReviewData[]>(reviewsPath, [])
    const alreadyReviewed = reviews.some((review) => review.user === user)
    if (alreadyReviewed) {
      return res.status(409).json({
        success: false,
        error: 'User has already reviewed this event'
      })
    }
    const review: ReviewData = {
      user,
      rating,
      comment
    }
    reviews.push(review);
    writeJsonFile(reviewsPath, reviews);
    return res.json({
      success: true,
      message: 'Successfully reviewed this event',
      event: foundEvent.event,
      review
    })
  } catch (error) {
    return handleError(res, error, 'Event review failed')
  }
})
app.delete('/api/events/:id', (req: Request, res: Response) => {
  try {

    const id =
      String(
        req.params['id'] || ''
      ).trim();

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Missing event id'
      });
    }

    const foundEvent =
      findEventById(id);

    if (!foundEvent) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }

    const eventPath =
      eventDir(
        foundEvent.user,
        foundEvent.event.event_name
      );

    if (fs.existsSync(eventPath)) {
      fs.removeSync(eventPath);
    }

    return res.json({
      success: true,
      message: 'Event deleted successfully'
    });

  } catch (error) {

    return handleError(
      res,
      error,
      'Delete event failed'
    );
  }
});
app.put('/api/events/:id', (req: Request, res: Response) => {
  try {
    const id =
      String(
        req.params['id'] || ''
      ).trim();

    const event_name =
      String(
        req.body.event_name || ''
      ).trim();

    const event_start_time =
      String(
        req.body.event_start_time || ''
      ).trim();

    const event_end_time =
      String(
        req.body.event_end_time || ''
      ).trim();
    const capacityValue =
      req.body.capacity;
    if (
      !id ||
      !event_name ||
      !event_start_time ||
      !event_end_time
    ) {
      return res.status(400).json({
        success: false,
        error:
          'Missing id, event_name, event_start_time or event_end_time'
      });
    }

    if (!validateEventName(event_name)) {
      return res.status(400).json({
        success: false,
        error:
          'Event name must contain from 2 to 100 characters'
      });
    }

    if (
      !validateDateTime(event_start_time) ||
      !validateDateTime(event_end_time)
    ) {
      return res.status(400).json({
        success: false,
        error:
          'Invalid event date or time'
      });
    }

    if (
      new Date(event_end_time) <=
      new Date(event_start_time)
    ) {
      return res.status(400).json({
        success: false,
        error:
          'Event end time must be after start time'
      });
    }

    const foundEvent =
      findEventById(id);

    if (!foundEvent) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }
    let capacity: number | null =
      foundEvent.event.capacity;

    if (
      capacityValue !== null &&
      capacityValue !== undefined &&
      capacityValue !== ''
    ) {
      capacity = Number(capacityValue);

      if (
        !Number.isInteger(capacity) ||
        capacity < 1
      ) {
        return res.status(400).json({
          success: false,
          error:
            'Capacity must be a positive integer'
        });
      }
    }
    const oldEventPath =
      eventDir(
        foundEvent.user,
        foundEvent.event.event_name
      );

    const newEventPath =
      eventDir(
        foundEvent.user,
        event_name
      );

    if (
      oldEventPath !== newEventPath &&
      fs.existsSync(newEventPath)
    ) {
      return res.status(409).json({
        success: false,
        error:
          'Event with this name already exists'
      });
    }

    const updatedEvent: EventData = {
      id,
      event_name,
      event_start_time,
      event_end_time,
      capacity
    };

    if (oldEventPath !== newEventPath) {
      fs.ensureDirSync(newEventPath);

      writeEventMeta(
        foundEvent.user,
        event_name,
        updatedEvent
      );

      fs.removeSync(oldEventPath);
    } else {
      writeEventMeta(
        foundEvent.user,
        event_name,
        updatedEvent
      );
    }

    return res.json({
      success: true,
      event: updatedEvent
    });

  } catch (error) {
    return handleError(
      res,
      error,
      'Edit event failed'
    );
  }
});
app.get('/api/events', (_req: Request, res: Response) => {
  return res.json(getAllEvents().map((event) => ({
    id: event.id,
    event_name: event.event_name,
    event_start_time: event.event_start_time,
    event_end_time: event.event_end_time
  })));
});
export async function bootStrap(): Promise<void> {
  if (isStarted) return;
  isStarted = true;
  fs.ensureDirSync(ROOT);
  app.listen(port, () => {
    console.log(`[BACKEND] Server is running on http://localhost:${port}`);
    console.log(`[BACKEND] User files root: ${ROOT}`);
  });
}
bootStrap()
