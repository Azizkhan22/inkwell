import { z } from "zod";

// Request body schemas. Shared by API routes and unit tests.

export const loginSchema = z.object({
  userId: z.uuid({ error: "Choose a valid user." }),
});

export type LoginInput = z.infer<typeof loginSchema>;
