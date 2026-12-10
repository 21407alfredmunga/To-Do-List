"use client";

import { useActionState } from "react";
import { addItem } from "./actions";
import { initialItemFormState } from "./validation";

export function AddItemForm({ listId }: { listId: string }) {
  const [state, formAction, pending] = useActionState(addItem, initialItemFormState);

  return (
    <form className="list-form" action={formAction} aria-busy={pending}>
      <input type="hidden" name="listId" value={listId} />
      <div className="field">
        <label htmlFor="new-task">New task</label>
        <input key={state.revision} id="new-task" name="text" type="text" autoComplete="off" placeholder="Buy milk" />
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
        {pending ? "Adding…" : "Add task"}
      </button>
    </form>
  );
}
