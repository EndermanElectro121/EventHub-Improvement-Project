import prisma from "../config/database.js";
interface RegistrationData {
  name: string;
  email: string;
  phone?: string | null;
  comment?: string | null;
}
export async function registerForEvent(
  eventId: string,
  userId: string,
  data: RegistrationData
) {
  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
    },
    include: {
      _count: {
        select: {
          registrations: true,
        },
      },
    },
  });
  if (!event) {
    throw new Error("EVENT_NOT_FOUND");
  }
  const existingRegistration =
    await prisma.registration.findUnique({
      where: {
        userId_eventId: {
          userId,
          eventId,
        },
      },
    });

  if (existingRegistration) {
    throw new Error("ALREADY_REGISTERED");
  }
  if (
    event.capacity !== null &&
    event._count.registrations >= event.capacity
  ) {
    throw new Error("EVENT_FULL");
  }
  return prisma.registration.create({
    data: {
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone?.trim() || null,
      comment: data.comment?.trim() || null,
      userId,
      eventId,
    },
  });
}
export async function getEventRegistrations(
  eventId: string,
  userId: string
) {
  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
    },
  });
  if (!event) {
    throw new Error("EVENT_NOT_FOUND");
  }
  if (event.ownerId !== userId) {
    throw new Error("FORBIDDEN");
  }
  return prisma.registration.findMany({
    where: {
      eventId,
    },
    orderBy: {
      registeredAt: "asc",
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      comment: true,
      registeredAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}
export async function cancelRegistration(
  eventId: string,
  userId: string
) {
  const registration =
    await prisma.registration.findUnique({
      where: {
        userId_eventId: {
          userId,
          eventId,
        },
      },
    });
  if (!registration) {
    throw new Error("REGISTRATION_NOT_FOUND");
  }

  await prisma.registration.delete({
    where: {
      id: registration.id,
    },
  });
}
