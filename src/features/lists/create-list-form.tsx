"use client";

import { useActionState } from "react";
import { createList } from "./actions";
import { initialListFormState } from "./validation";

export function CreateListForm() {
  const [state, formAction, pending] = useActionState(createList, initialListFormState);

  return (
    <form className="panel stack" action={formAction} aria-busy={pending}>
      <label className="field" htmlFor="list-name">
        <span>New list</span>
        <input key={state.revision} id="list-name" name="name" type="text" autoComplete="off" placeholder="Groceries" />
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
        {pending ? "Creating…" : "Create list"}
      </button>
    </form>
  );
}
