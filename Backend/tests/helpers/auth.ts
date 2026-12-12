import request from "supertest";
import { app } from "../../src/app.js";
import { prisma } from "../../src/lib/prisma.js";

export async function makeToken(email: string, role: "USER" | "ADMIN" = "USER") {
  const password = "Strong#Pass123";

  await request(app)
    .post("/auth/register")
    .send({ email, password, firstName: "Test", lastName: "User" });

  await prisma.user.update({ where: { email }, data: { role } });

  const login = await request(app).post("/auth/login").send({ email, password });
  return login.body.data.token as string;
}

// köhnə ad (bəzi testlər hələ bunu çağırır)
export const madeToken = makeToken;