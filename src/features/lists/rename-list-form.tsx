"use client";

import { useActionState } from "react";
import { renameList } from "./actions";
import { initialListFormState } from "./validation";

export function RenameListForm({ listId, name }: { listId: string; name: string }) {
  const [state, formAction, pending] = useActionState(renameList, initialListFormState);

  return (
    <form className="panel stack" action={formAction} key={name} aria-busy={pending}>
      <input type="hidden" name="listId" value={listId} />
      <label className="field" htmlFor="rename-list">
        <span>List name</span>
        <input id="rename-list" name="name" type="text" autoComplete="off" defaultValue={name} />
      </label>
      {state.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p className="form-note" role="status">
          {state.message}
        </p>
      ) : null}
      <button className="button button-primary" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save name"}
      </button>
    </form>
  );
}
