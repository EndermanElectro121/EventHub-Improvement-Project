import { randomUUID } from "node:crypto";
import prisma from "../config/database.js";

export type CalendarLocationMode = "city" | "global";

export interface CalendarCreateData {
  calendarName: string;
  calendarDescription: string;
  color: string;
  publicLink: string;
  locationMode: CalendarLocationMode;
}

interface CalendarRow {
  id: string;
  calendarName: string;
  calendarDescription: string;
  color: string;
  publicLink: string;
  locationMode: CalendarLocationMode;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

let tableReady = false;

async function columnExists(columnName: string): Promise<boolean> {
  const rows = await prisma.$queryRaw<Array<{ exists: boolean }>>`
    SELECT EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'Calendar'
        AND column_name = ${columnName}
    ) AS "exists"
  `;

  return Boolean(rows[0]?.exists);
}

async function ensureCalendarTable(): Promise<void> {
  if (tableReady) {
    return;
  }

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Calendar" (
      "id" TEXT PRIMARY KEY,
      "calendarName" TEXT NOT NULL,
      "calendarDescription" TEXT NOT NULL DEFAULT '',
      "color" TEXT NOT NULL DEFAULT '#d9d9d9',
      "publicLink" TEXT NOT NULL DEFAULT '',
      "locationMode" TEXT NOT NULL DEFAULT 'global',
      "ownerId" TEXT NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Если таблица уже существовала в более старой версии проекта,
  // гарантируем наличие колонок, которые использует текущий API.
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "Calendar"
      ADD COLUMN IF NOT EXISTS "calendarName" TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS "calendarDescription" TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS "color" TEXT NOT NULL DEFAULT '#d9d9d9',
      ADD COLUMN IF NOT EXISTS "publicLink" TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS "locationMode" TEXT NOT NULL DEFAULT 'global',
      ADD COLUMN IF NOT EXISTS "ownerId" TEXT,
      ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  `);

  // Поддержка старых snake_case колонок, если они уже были в БД.
  if (await columnExists("calendar_name")) {
    await prisma.$executeRawUnsafe(`
      UPDATE "Calendar"
      SET "calendarName" = "calendar_name"
      WHERE ("calendarName" = '' OR "calendarName" IS NULL)
        AND "calendar_name" IS NOT NULL
    `);
  }

  if (await columnExists("calendar_description")) {
    await prisma.$executeRawUnsafe(`
      UPDATE "Calendar"
      SET "calendarDescription" = COALESCE("calendar_description", '')
      WHERE "calendarDescription" = ''
    `);
  }

  if (await columnExists("public_link")) {
    await prisma.$executeRawUnsafe(`
      UPDATE "Calendar"
      SET "publicLink" = COALESCE("public_link", '')
      WHERE "publicLink" = ''
    `);
  }

  if (await columnExists("location_mode")) {
    await prisma.$executeRawUnsafe(`
      UPDATE "Calendar"
      SET "locationMode" = CASE
        WHEN "location_mode" = 'city' THEN 'city'
        ELSE 'global'
      END
    `);
  }

  if (await columnExists("owner_id")) {
    await prisma.$executeRawUnsafe(`
      UPDATE "Calendar"
      SET "ownerId" = "owner_id"
      WHERE "ownerId" IS NULL
        AND "owner_id" IS NOT NULL
    `);
  }

  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS "Calendar_ownerId_idx"
    ON "Calendar" ("ownerId")
  `);

  tableReady = true;
}

function normalizeCalendar(row: CalendarRow) {
  return {
    id: row.id,
    calendarName: row.calendarName,
    calendarDescription: row.calendarDescription,
    color: row.color,
    publicLink: row.publicLink,
    locationMode: row.locationMode === "city" ? "city" : "global",
    ownerId: row.ownerId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function getUserCalendars(ownerId: string) {
  await ensureCalendarTable();

  const rows = await prisma.$queryRaw<CalendarRow[]>`
    SELECT
      "id",
      "calendarName",
      "calendarDescription",
      "color",
      "publicLink",
      "locationMode",
      "ownerId",
      "createdAt",
      "updatedAt"
    FROM "Calendar"
    WHERE "ownerId" = ${ownerId}
    ORDER BY "createdAt" DESC
  `;

  return rows.map(normalizeCalendar);
}

export async function createCalendar(
  ownerId: string,
  data: CalendarCreateData
) {
  await ensureCalendarTable();

  const id = randomUUID();
  const now = new Date();

  await prisma.$executeRaw`
    INSERT INTO "Calendar" (
      "id",
      "calendarName",
      "calendarDescription",
      "color",
      "publicLink",
      "locationMode",
      "ownerId",
      "createdAt",
      "updatedAt"
    ) VALUES (
      ${id},
      ${data.calendarName},
      ${data.calendarDescription},
      ${data.color},
      ${data.publicLink},
      ${data.locationMode},
      ${ownerId},
      ${now},
      ${now}
    )
  `;

  const rows = await prisma.$queryRaw<CalendarRow[]>`
    SELECT
      "id",
      "calendarName",
      "calendarDescription",
      "color",
      "publicLink",
      "locationMode",
      "ownerId",
      "createdAt",
      "updatedAt"
    FROM "Calendar"
    WHERE "id" = ${id}
    LIMIT 1
  `;

  const calendar = rows[0];

  if (!calendar) {
    throw new Error("CALENDAR_CREATE_FAILED");
  }

  return normalizeCalendar(calendar);
}
