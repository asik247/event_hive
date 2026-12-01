import type { AuthPayload } from "../types/type";

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}