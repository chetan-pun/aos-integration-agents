import { NextFunction } from "express";
import { z } from "zod";

export const validateZod = (schema: z.ZodSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
      const result = schema.safeParse(req.body);
      if (!result.success) {
        throw new ValidationError(result.error.errors[0].message);
      }
      next();
    };
  }