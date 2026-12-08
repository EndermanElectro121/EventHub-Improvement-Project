import { Router } from "express";

import {
  create,
  getAll,
  getOne,
  remove,
  update,
  getPublished,
  publish,
} from "../controllers/event.controller.js";

import {
  authMiddleware,
} from "../middleware/auth.middleware.js";

import {
  validateEvent,
} from "../middleware/validation.middleware.js";


const router = Router();


// =====================================
// PUBLIC ROUTES
// =====================================

// Все опубликованные события
// доступны всем пользователям
router.get(
  "/public",
  getPublished
);


// =====================================
// AUTHORIZED USER EVENTS
// =====================================

// События текущего пользователя
router.get(
  "/",
  authMiddleware,
  getAll
);


// Создание события
router.post(
  "/",
  authMiddleware,
  validateEvent,
  create
);


// Публикация события
router.patch(
  "/:id/publish",
  authMiddleware,
  publish
);


// Получение одного события
router.get(
  "/:id",
  getOne
);


// Редактирование события
router.put(
  "/:id",
  authMiddleware,
  update
);


// Удаление события
router.delete(
  "/:id",
  authMiddleware,
  remove
);


export default router;
