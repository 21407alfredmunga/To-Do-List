"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { deleteList } from "./actions";
import { initialListFormState } from "./validation";

export function DeleteListButton({ listId, listName }: { listId: string; listName: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(deleteList, initialListFormState);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <div className="section-gap">
      <button className="button button-danger" type="button" onClick={() => setOpen(true)}>
        Delete list
      </button>
      <dialog
        ref={dialogRef}
        className="confirm-dialog"
        aria-labelledby="delete-list-title"
        aria-describedby="delete-list-description"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) setOpen(false);
        }}
      >
        <form className="stack" action={formAction}>
          <input type="hidden" name="listId" value={listId} />
          <h2 id="delete-list-title">Delete this list?</h2>
          <p id="delete-list-description">
            This permanently removes <strong>{listName}</strong> and every task on it. You cannot undo this.
          </p>
          {state.error ? (
            <p className="form-error" role="alert">
              {state.error}
            </p>
          ) : null}
          <div className="actions">
            <button className="button button-ghost" type="button" onClick={() => setOpen(false)} disabled={pending}>
              Cancel
            </button>
            <button className="button button-danger" type="submit" disabled={pending}>
              {pending ? "Deleting…" : "Delete list"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
