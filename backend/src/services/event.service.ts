import prisma from "../config/database.js";
interface CreateEventData {
  eventName: string;
  startTime: string;
  endTime: string;
  location?: string;
  address?: string;
  description?: string;
  timezone?: string;
  capacity?: number | null;
  approvalRequired?: boolean;
  price?: number;
  currency?: string;
  imageUrl?: string | null;
  published?: boolean;
  announced?: boolean;
}
interface UpdateEventData {
  eventName?: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  address?: string;
  description?: string;
  timezone?: string;
  capacity?: number | null;
  approvalRequired?: boolean;
  price?: number;
  currency?: string;
  imageUrl?: string | null;
  published?: boolean;
  announced?: boolean;
}
export async function createEvent(
  userId: string,
  data: CreateEventData
) {
  return prisma.event.create({
    data: {
      eventName: data.eventName.trim(),
      startTime: new Date(data.startTime),
      endTime: new Date(data.endTime),
      location: data.location?.trim() ?? "",
      description: data.description?.trim() ?? "",
      timezone: data.timezone ?? "Europe/Warsaw",
      capacity: data.capacity ?? null,
      approvalRequired: data.approvalRequired ?? false,
      price: data.price ?? 0,
      currency: data.currency ?? "PLN",
      ownerId: userId,
      address:
        data.address?.trim() ?? '',
      imageUrl:
        data.imageUrl ?? null,
      published:
        data.published ?? false,
      announced:
        data.announced ?? false,
    },
  });
}
export async function getEvents(userId: string) {
  return prisma.event.findMany({
    where: {
      ownerId: userId,
    },
    orderBy: {
      startTime: "asc",
    },
    include: {
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      _count: {
        select: {
          registrations: true,
        },
      },
    },
  });
}
export async function getPublishedEvents() {
  return prisma.event.findMany({
    where: {
      published: true,
    },
    orderBy: {
      startTime: "asc",
    },
    include: {
      owner: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          registrations: true,
        },
      },
    },
  });
}
export async function getEventById(eventId: string) {
  return prisma.event.findUnique({
    where: {
      id: eventId,
    },
    include: {
      owner: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}
export async function updateEvent(
  eventId: string,
  userId: string,
  data: UpdateEventData
) {
  const event =
    await prisma.event.findUnique({
      where: {
        id: eventId,
      },
    });
  if (!event) {
    throw new Error(
      "EVENT_NOT_FOUND"
    );
  }
  if (event.ownerId !== userId) {
    throw new Error(
      "FORBIDDEN"
    );
  }
  return prisma.event.update({
    where: {
      id: eventId,
    },
    data: {
      ...(data.eventName !== undefined && {
        eventName:
          data.eventName.trim(),
      }),
      ...(data.startTime !== undefined && {
        startTime:
          new Date(data.startTime),
      }),
      ...(data.endTime !== undefined && {
        endTime:
          new Date(data.endTime),
      }),
      ...(data.location !== undefined && {
        location:
          data.location.trim(),
      }),
      ...(data.address !== undefined && {
        address:
          data.address.trim(),
      }),
      ...(data.description !== undefined && {
        description:
          data.description.trim(),
      }),
      ...(data.timezone !== undefined && {
        timezone:
          data.timezone,
      }),
      ...(data.capacity !== undefined && {
        capacity:
          data.capacity,
      }),
      ...(data.approvalRequired !== undefined && {
        approvalRequired:
          data.approvalRequired,
      }),
      ...(data.price !== undefined && {
        price:
          data.price,
      }),
      ...(data.currency !== undefined && {
        currency:
          data.currency,
      }),
      ...(data.imageUrl !== undefined && {
        imageUrl:
          data.imageUrl,
      }),
    },
  });
}
export async function publishEvent(
  eventId: string,
  userId: string
) {
  const event =
    await prisma.event.findUnique({
      where: {
        id: eventId,
      },
    });
  if (!event) {
    throw new Error(
      "EVENT_NOT_FOUND"
    );
  }
  if (event.ownerId !== userId) {
    throw new Error(
      "FORBIDDEN"
    );
  }
  return prisma.event.update({
    where: {
      id: eventId,
    },
    data: {
      published: true,
    },
  });
}
export async function deleteEvent(
  eventId: string,
  userId: string
): Promise<void> {
  const event =
    await prisma.event.findUnique({
      where: {
        id: eventId,
      },
    });
  if (!event) {
    throw new Error(
      "EVENT_NOT_FOUND"
    );
  }
  if (event.ownerId !== userId) {
    throw new Error(
      "FORBIDDEN"
    );
  }
  await prisma.event.delete({
    where: {
      id: eventId,
    },
  });
}
