import type { Request, Response } from "express";
import { mapToAuthResponse } from "./auth.mapper";
import { parseLoginInput } from "./auth.schema";
import { login } from "./auth.service";

export async function loginController(req: Request, res: Response) {
  const input = parseLoginInput(req.body);
  const result = await login(input);

  res.json(mapToAuthResponse(result));
}
