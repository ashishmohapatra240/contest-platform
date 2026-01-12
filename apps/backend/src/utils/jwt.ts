import type { Role } from "@repo/database/src/client.js";
import jwt from "jsonwebtoken";

export const generateToken = (userId: string, role: Role) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET || "", {
    expiresIn: "1h",
  });
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, process.env.JWT_SECRET || "");
};
