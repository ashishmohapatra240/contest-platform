import "dotenv/config";
import express from "express";
import type { Express, Request, Response } from "express";
import bodyParser from "body-parser";
import { prisma } from "@repo/database/src/client.js";

const app: Express = express();

app.use(express.json());
app.use(bodyParser.json());

app.get("/", (req: Request, res: Response) => {
  res.send("Hello Contest");
});

app.get("/users", async (req: Request, res: Response) => {
  const users = await prisma.user.findMany();
  res.json(users);
});

app.post("/users", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.create({
    data: { email, password },
  });
  res.json(user);
});

app.listen(4000, () => {
  console.log("Server is running on port 4000");
});

export default app;
