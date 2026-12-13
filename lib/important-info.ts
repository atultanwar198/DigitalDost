export const importantInfoCategories = [
  "note",
  "date",
  "reference",
  "other",
] as const;

export type ImportantInfoCategory = (typeof importantInfoCategories)[number];

export function isImportantInfoCategory(
  value: unknown,
): value is ImportantInfoCategory {
  return importantInfoCategories.some((category) => category === value);
}

export const importantInfoCategoryLabels: Record<
  ImportantInfoCategory,
  string
> = {
  note: "Note",
  date: "Important date",
  reference: "ID / Reference",
  other: "Other",
};

export type ImportantInfoRecord = {
  id: string;
  title: string;
  category: ImportantInfoCategory;
  details: string;
  important_date: string | null;
  created_at: string;
  updated_at: string;
};

export type ImportantInfoInput = {
  title: string;
  category: ImportantInfoCategory;
  details: string;
  importantDate: string | null;
};

type ParsedImportantInfoInput =
  | { valid: true; input: ImportantInfoInput }
  | { valid: false; error: string };

function isImportantDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export function parseImportantInfoInput(
  value: unknown,
): ParsedImportantInfoInput {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { valid: false, error: "Invalid request body." };
  }

  const body = value as Record<string, unknown>;
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (body.details !== undefined && typeof body.details !== "string") {
    return { valid: false, error: "Enter details as text." };
  }
  const details = typeof body.details === "string" ? body.details.trim() : "";
  const category = isImportantInfoCategory(body.category)
    ? body.category
    : null;
  if (
    body.importantDate !== undefined &&
    body.importantDate !== null &&
    typeof body.importantDate !== "string"
  ) {
    return { valid: false, error: "Choose a valid date." };
  }
  const rawDate =
    typeof body.importantDate === "string" ? body.importantDate.trim() : "";
  const importantDate = rawDate || null;

  if (!title || title.length > 100) {
    return {
      valid: false,
      error: "Add a title between 1 and 100 characters.",
    };
  }
  if (details.length > 2000) {
    return {
      valid: false,
      error: "Details must be 2,000 characters or fewer.",
    };
  }
  if (!category) {
    return { valid: false, error: "Choose a valid information type." };
  }
  if (
    importantDate !== null &&
    (typeof importantDate !== "string" || !isImportantDate(importantDate))
  ) {
    return { valid: false, error: "Choose a valid date." };
  }
  if (category === "date" && !importantDate) {
    return {
      valid: false,
      error: "Add a date for an important-date entry.",
    };
  }

  return {
    valid: true,
    input: { title, category, details, importantDate },
  };
}
