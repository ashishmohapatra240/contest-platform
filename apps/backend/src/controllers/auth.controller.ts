import type { Request, Response } from "express";
import { prisma } from "@repo/database/src/client.js";
import bcrypt from "bcrypt";
import { loginSchema, registerSchema } from "../schemas/auth.schema.js";
import { generateToken, verifyToken } from "../utils/jwt.js";

export const register = async (req: Request, res: Response) => {
  try {
    const { success, data, error } = registerSchema.safeParse(req.body);

    if (!success) {
      return res.status(400).json({ message: error.message });
    }
    const { name, email, password } = data;

    const hashedPassword = await bcrypt.hash(password, 10);

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role: "USER" },
    });
    const token = generateToken(user.id, user.role);
    res.status(201).json({ token });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { success, data, error } = loginSchema.safeParse(req.body);
    if (!success) {
      return res.status(400).json({ message: error.message });
    }
    const { email, password } = data;
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user.id, user.role);
    res.status(200).json({ token });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const me = async (req: Request, res: Response) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await prisma.user.findUnique({
      where: { id: user.id },
    });

    if (!userData) {
      return res.status(400).json({ message: "User not found" });
    }

    res.status(200).json({ userData });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};
