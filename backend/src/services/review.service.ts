import prisma from "../config/database.js";
interface ReviewData {
  rating: number;
  comment: string;
}
export async function createReview(
  eventId: string,
  userId: string,
  data: ReviewData
) {
  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
    },
  });

  if (!event) {
    throw new Error("EVENT_NOT_FOUND");
  }

  if (event.endTime.getTime() >= Date.now()) {
    throw new Error("EVENT_NOT_FINISHED");
  }

  const existingReview = await prisma.review.findUnique({
    where: {
      userId_eventId: {
        userId,
        eventId,
      },
    },
  });
  if (existingReview) {
    throw new Error("REVIEW_ALREADY_EXISTS");
  }
  return prisma.review.create({
    data: {
      rating: data.rating,
      comment: data.comment.trim(),
      userId,
      eventId,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}
export async function getEventReviews(eventId: string) {
  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
    },
  });
  if (!event) {
    throw new Error("EVENT_NOT_FOUND");
  }
  return prisma.review.findMany({
    where: {
      eventId,
    },
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      rating: true,
      comment: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}
export async function deleteReview(
  eventId: string,
  userId: string
) {
  const review = await prisma.review.findUnique({
    where: {
      userId_eventId: {
        userId,
        eventId,
      },
    },
  });
  if (!review) {
    throw new Error("REVIEW_NOT_FOUND");
  }
  await prisma.review.delete({
    where: {
      id: review.id,
    },
  });
}
