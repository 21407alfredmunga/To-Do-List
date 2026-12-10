const LIST_NAME_MAX = 100;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ListFormState = {
  error: string | null;
  message: string | null;
  revision: number;
};

export const initialListFormState: ListFormState = {
  error: null,
  message: null,
  revision: 0,
};

export function parseListName(value: unknown): { ok: true; name: string } | { ok: false; error: string } {
  if (typeof value !== "string" || value.trim() === "") {
    return { ok: false, error: "Enter a list name. Spaces alone are not a name." };
  }
  const name = value.trim();
  if (name.length > LIST_NAME_MAX) {
    return { ok: false, error: "List names must be 100 characters or fewer." };
  }
  return { ok: true, name };
}

export function parseListId(value: unknown): { ok: true; id: string } | { ok: false; error: string } {
  if (typeof value !== "string" || !UUID_PATTERN.test(value)) {
    return { ok: false, error: "That list is not available." };
  }
  return { ok: true, id: value };
}

export function openCountLabel(count: number): string {
  if (count === 0) return "No open tasks";
  if (count === 1) return "1 open task";
  return `${count} open tasks`;
}
