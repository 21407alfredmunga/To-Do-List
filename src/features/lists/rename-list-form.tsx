"use client";

import { useActionState } from "react";
import { renameList } from "./actions";
import { initialListFormState } from "./validation";

export function RenameListForm({ listId, name }: { listId: string; name: string }) {
  const [state, formAction, pending] = useActionState(renameList, initialListFormState);

  return (
    <form className="panel list-form" action={formAction} key={name} aria-busy={pending}>
      <input type="hidden" name="listId" value={listId} />
      <div className="field">
        <label htmlFor="rename-list">List name</label>
        <input id="rename-list" name="name" type="text" autoComplete="off" defaultValue={name} />
      </div>
      {state.error ? (
        <p className="form-alert" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p className="form-success" role="status">
          {state.message}
        </p>
      ) : null}
      <button className="button-primary" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save name"}
      </button>
    </form>
  );
}
