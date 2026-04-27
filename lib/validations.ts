import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .min(7, "Enter a reachable phone number.")
  .max(32, "Phone number is too long.")
  .regex(/^[+\d][\d\s().-]+$/, "Use a valid phone number.");

const requiredText = (label: string) =>
  z.string().trim().min(1, `${label} is required.`).max(120);

export const activationSchema = z.object({
  owner_name: requiredText("Owner name"),
  owner_phone: phoneSchema,
  plate_number: requiredText("Plate number").max(32),
  car_make: z.string().trim().max(80).optional(),
  car_model: z.string().trim().max(80).optional(),
  emergency_contact_name: requiredText("Emergency contact name"),
  emergency_contact_phone: phoneSchema,
});

export const reportSchema = z.object({
  report_type: z.enum(["wrong_parking", "accident"]),
  note: z.string().trim().max(500, "Keep the note under 500 characters.").optional(),
  reporter_phone: z
    .string()
    .trim()
    .max(32, "Phone number is too long.")
    .optional()
    .refine((value) => !value || /^[+\d][\d\s().-]+$/.test(value), {
      message: "Use a valid phone number.",
    }),
});

export const stickerBatchSchema = z.object({
  quantity: z.coerce
    .number()
    .int("Enter a whole number.")
    .min(1, "Generate at least 1 sticker.")
    .max(500, "Generate 500 stickers or fewer per batch."),
});

export type ActivationInput = z.infer<typeof activationSchema>;
export type ReportInput = z.infer<typeof reportSchema>;
export type StickerBatchInput = z.infer<typeof stickerBatchSchema>;
