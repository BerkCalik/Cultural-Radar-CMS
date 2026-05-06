import type { DocumentData, QueryDocumentSnapshot } from "firebase-admin/firestore";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore } from "@/lib/firebase/admin";
import type { Country, CountryLocalization, CountryMutationInput } from "@/types/country";

function toIsoString(value: unknown): string | null {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return value.toDate().toISOString();
  }

  return null;
}

function toString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function toNumber(value: unknown): number {
  return typeof value === "number" ? value : 0;
}

function mapLocalization(snapshot: QueryDocumentSnapshot<DocumentData>): CountryLocalization {
  const data = snapshot.data();

  return {
    lang: snapshot.id,
    name: toString(data.name),
    description: toString(data.description),
  };
}

async function getLocalizations(countryId: string): Promise<CountryLocalization[]> {
  const db = getAdminFirestore();
  const snapshot = await db
    .collection("countries")
    .doc(countryId)
    .collection("localizations")
    .orderBy("__name__")
    .get();

  return snapshot.docs.map(mapLocalization);
}

async function mapCountry(snapshot: QueryDocumentSnapshot<DocumentData>): Promise<Country> {
  const data = snapshot.data();
  const localizations = await getLocalizations(snapshot.id);

  return {
    id: snapshot.id,
    countryCode: toString(data.countryCode),
    region: toString(data.region),
    order: toNumber(data.order),
    accentColor: toString(data.accentColor),
    imageUrl: toString(data.imageUrl),
    isPublished: typeof data.isPublished === "boolean" ? data.isPublished : false,
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
    localizations,
  };
}

function countryDocumentData(input: CountryMutationInput) {
  return {
    countryCode: input.countryCode,
    region: input.region,
    order: input.order,
    accentColor: input.accentColor,
    imageUrl: input.imageUrl,
    isPublished: input.isPublished,
  };
}

async function setLocalizations(input: CountryMutationInput) {
  const db = getAdminFirestore();
  const batch = db.batch();
  const countryRef = db.collection("countries").doc(input.countryId);

  input.localizations.forEach((localization) => {
    batch.set(countryRef.collection("localizations").doc(localization.lang), {
      name: localization.name,
      description: localization.description,
    });
  });

  await batch.commit();
}

export async function getCountries(): Promise<Country[]> {
  const db = getAdminFirestore();
  const snapshot = await db.collection("countries").get();
  const countries = await Promise.all(snapshot.docs.map(mapCountry));

  return countries.sort((a, b) => {
    if (a.order !== b.order) {
      return a.order - b.order;
    }

    return a.countryCode.localeCompare(b.countryCode, "tr");
  });
}

export async function createCountry(input: CountryMutationInput): Promise<void> {
  const db = getAdminFirestore();
  const countryRef = db.collection("countries").doc(input.countryId);
  const existingCountry = await countryRef.get();

  if (existingCountry.exists) {
    throw new Error("Bu ülke ID'si zaten kullanılıyor.");
  }

  await countryRef.set({
    ...countryDocumentData(input),
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  await setLocalizations(input);
}

export async function updateCountry(input: CountryMutationInput): Promise<void> {
  const db = getAdminFirestore();
  const countryRef = db.collection("countries").doc(input.countryId);
  const existingCountry = await countryRef.get();

  if (!existingCountry.exists) {
    throw new Error("Güncellenecek ülke bulunamadı.");
  }

  const currentData = existingCountry.data();
  const currentCountryCode = toString(currentData?.countryCode);

  await countryRef.update({
    ...countryDocumentData({
      ...input,
      countryCode: currentCountryCode || input.countryCode,
    }),
    updatedAt: FieldValue.serverTimestamp(),
  });

  await setLocalizations(input);
}
