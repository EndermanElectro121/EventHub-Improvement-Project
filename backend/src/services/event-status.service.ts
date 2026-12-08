import prisma from "../config/database.js";

interface EventStatusRow {
  id: string;
  published: boolean;
}

export async function setEventPublished(
  ownerId: string,
  eventId: string,
  published: boolean
): Promise<EventStatusRow | null> {
  const updatedAt = new Date();

  const changedRows = await prisma.$executeRaw`
    UPDATE "Event"
    SET
      "published" = ${published},
      "updatedAt" = ${updatedAt}
    WHERE
      "id" = ${eventId}
      AND "ownerId" = ${ownerId}
  `;

  if (changedRows === 0) {
    return null;
  }

  const rows = await prisma.$queryRaw<EventStatusRow[]>`
    SELECT
      "id",
      "published"
    FROM "Event"
    WHERE
      "id" = ${eventId}
      AND "ownerId" = ${ownerId}
    LIMIT 1
  `;

  return rows[0] ?? null;
}
