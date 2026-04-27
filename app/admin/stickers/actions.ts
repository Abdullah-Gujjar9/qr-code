"use server";

import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin-auth";
import {
  generateStickerBatchRows,
  getExistingStickerTokens,
} from "@/lib/queries";
import { generateUniqueStickerTokens } from "@/lib/tokens";
import { type ActionState } from "@/lib/utils";
import { stickerBatchSchema } from "@/lib/validations";

const TOKEN_LENGTH = 8;
const MAX_GENERATION_ATTEMPTS = 5;

async function reserveUniqueTokens(quantity: number) {
  const reserved = new Set<string>();
  const accepted: string[] = [];
  let cycles = 0;

  while (accepted.length < quantity) {
    if (cycles >= 10) {
      throw new Error("Could not reserve a unique sticker token batch.");
    }

    cycles += 1;

    const remaining = quantity - accepted.length;
    const candidates = generateUniqueStickerTokens({
      quantity: Math.max(remaining * 2, remaining),
      length: TOKEN_LENGTH,
      existingTokens: reserved,
    });

    const existing = await getExistingStickerTokens(candidates);

    for (const token of candidates) {
      reserved.add(token);

      if (existing.has(token)) {
        continue;
      }

      accepted.push(token);

      if (accepted.length === quantity) {
        break;
      }
    }
  }

  return accepted;
}

export async function generateStickerBatch(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const adminSession = await getAdminSession();

  if (!adminSession) {
    return {
      ok: false,
      message: "Your admin session expired. Sign in again to generate stickers.",
    };
  }

  const parsed = stickerBatchSchema.safeParse({
    quantity: formData.get("quantity"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the batch quantity and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { quantity } = parsed.data;

  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt += 1) {
    try {
      const tokens = await reserveUniqueTokens(quantity);
      const rows = await generateStickerBatchRows(tokens);

      if (rows.length === 0) {
        throw new Error("Sticker batch RPC returned no rows.");
      }

      revalidatePath("/admin");
      revalidatePath("/admin/stickers");
      revalidatePath("/admin/scans");

      return {
        ok: true,
        message: `Generated ${quantity} stickers from ${rows[0].serial_number} to ${rows.at(-1)?.serial_number}.`,
      };
    } catch (error) {
      const duplicateInsert =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "23505";

      if (duplicateInsert && attempt < MAX_GENERATION_ATTEMPTS - 1) {
        continue;
      }

      console.error("Sticker batch generation failed", error);
      return {
        ok: false,
        message: "The sticker batch could not be generated. Please try again.",
      };
    }
  }

  return {
    ok: false,
    message: "The sticker batch could not be generated. Please try again.",
  };
}
