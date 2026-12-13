import { z } from 'zod';

export const NOTE_MAX_LENGTH = 500;

export const personalNoteSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'Please write a short note before saving')
    .max(
      NOTE_MAX_LENGTH,
      `Note must be at most ${NOTE_MAX_LENGTH} characters`
    ),
});

export type PersonalNoteFormValues = z.infer<typeof personalNoteSchema>;
