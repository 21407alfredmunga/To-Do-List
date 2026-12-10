"use client";

import { useActionState } from "react";
import { createList } from "./actions";
import { initialListFormState } from "./validation";

export function CreateListForm() {
  const [state, formAction, pending] = useActionState(createList, initialListFormState);

  return (
    <form className="list-form" action={formAction} aria-busy={pending}>
      <div className="field">
        <label htmlFor="list-name">New list</label>
        <input key={state.revision} id="list-name" name="name" type="text" autoComplete="off" placeholder="Groceries" />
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
        {pending ? "Creating…" : "Create list"}
      </button>
    </form>
  );
}
