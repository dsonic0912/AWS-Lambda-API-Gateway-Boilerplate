import { z } from "zod";

export const TodoSchema = z.object({
  id: z.coerce.string(),
  title: z.string(),
  category: z.string(),
  description: z.string(),
  created_at: z.string(),
});

export type TodoType = z.infer<typeof TodoSchema>;
