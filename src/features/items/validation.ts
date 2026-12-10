const ITEM_TEXT_MAX = 500;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ItemFormState = {
  error: string | null;
  message: string | null;
  revision: number;
};

export const initialItemFormState: ItemFormState = {
  error: null,
  message: null,
  revision: 0,
};

export type Task = {
  id: string;
  text: string;
  isDone: boolean;
};

export function parseItemText(value: unknown): { ok: true; text: string } | { ok: false; error: string } {
  if (typeof value !== "string" || value.trim() === "") {
    return { ok: false, error: "Enter a task. Spaces alone are not a task." };
  }
  const text = value.trim();
  if (text.length > ITEM_TEXT_MAX) {
    return { ok: false, error: "Tasks must be 500 characters or fewer." };
  }
  return { ok: true, text };
}

export function parseItemId(value: unknown): { ok: true; id: string } | { ok: false; error: string } {
  if (typeof value !== "string" || !UUID_PATTERN.test(value)) {
    return { ok: false, error: "That task is not available." };
  }
  return { ok: true, id: value };
}

export function parseDone(value: unknown): { ok: true; isDone: boolean } | { ok: false; error: string } {
  if (value === "true") return { ok: true, isDone: true };
  if (value === "false") return { ok: true, isDone: false };
  return { ok: false, error: "That task could not be updated." };
}
