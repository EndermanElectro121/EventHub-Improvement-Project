import bcrypt from "bcrypt";
import prisma from "../config/database.js";
import { createToken } from "../utils/jwt.js";
interface RegisterData {
  name: string;
  email: string;
  password: string;
}
interface LoginData {
  email: string;
  password: string;
}
export async function registerUser(data: RegisterData) {
  const name = data.name.trim();
  const email = data.email.trim().toLowerCase();
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });
  if (existingUser) {
    throw new Error("USER_ALREADY_EXISTS");
  }
  const passwordHash = await bcrypt.hash(data.password, 12);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });
  const token = createToken(user.id);
  return {
    user,
    token,
  };
}
export async function loginUser(data: LoginData) {
  const email = data.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email },
  });
  if (!user) {
    throw new Error("INVALID_CREDENTIALS");
  }
  const passwordIsValid = await bcrypt.compare(
    data.password,
    user.passwordHash
  );
  if (!passwordIsValid) {
    throw new Error("INVALID_CREDENTIALS");
  }
  const token = createToken(user.id);
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
    token,
  };
}
