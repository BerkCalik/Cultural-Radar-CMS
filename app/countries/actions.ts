"use server";

import { revalidatePath } from "next/cache";
import { countryFormSchema, type CountryFormValues } from "@/lib/countries/schema";
import { createCountry, updateCountry } from "@/lib/firebase/countries";

export interface CountryActionState {
  ok: boolean;
  message: string;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Beklenmeyen bir hata oluştu.";
}

function parseCountryInput(input: CountryFormValues) {
  return countryFormSchema.safeParse(input);
}

export async function createCountryAction(input: CountryFormValues): Promise<CountryActionState> {
  const parsed = parseCountryInput(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Form verileri geçersiz.",
    };
  }

  try {
    await createCountry(parsed.data);
    revalidatePath("/countries");

    return {
      ok: true,
      message: "Ülke oluşturuldu.",
    };
  } catch (error) {
    return {
      ok: false,
      message: getErrorMessage(error),
    };
  }
}

export async function updateCountryAction(
  countryId: string,
  input: CountryFormValues,
): Promise<CountryActionState> {
  const parsed = parseCountryInput({
    ...input,
    countryId,
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Form verileri geçersiz.",
    };
  }

  if (input.countryId !== countryId) {
    return {
      ok: false,
      message: "Ülke ID edit sırasında değiştirilemez.",
    };
  }

  try {
    await updateCountry(parsed.data);
    revalidatePath("/countries");

    return {
      ok: true,
      message: "Ülke güncellendi.",
    };
  } catch (error) {
    return {
      ok: false,
      message: getErrorMessage(error),
    };
  }
}
