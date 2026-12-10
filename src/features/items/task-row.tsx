"use client";

import { useActionState } from "react";
import { deleteItem, editItem, toggleItem } from "./actions";
import { initialItemFormState, type Task } from "./validation";

export function TaskRow({ listId, task }: { listId: string; task: Task }) {
  const [toggleState, toggleAction, togglePending] = useActionState(toggleItem, initialItemFormState);
  const [editState, editAction, editPending] = useActionState(editItem, initialItemFormState);
  const [deleteState, deleteAction, deletePending] = useActionState(deleteItem, initialItemFormState);
  const error = toggleState.error ?? editState.error ?? deleteState.error;

  return (
    <li className={task.isDone ? "task is-done" : "task"}>
      <form action={toggleAction}>
        <input type="hidden" name="listId" value={listId} />
        <input type="hidden" name="itemId" value={task.id} />
        <input type="hidden" name="isDone" value={task.isDone ? "false" : "true"} />
        <label className="task-label">
          <input
            key={String(task.isDone)}
            className="task-check"
            type="checkbox"
            defaultChecked={task.isDone}
            disabled={togglePending}
            onChange={(event) => {
              const hidden = event.currentTarget.form?.elements.namedItem("isDone");
              if (hidden instanceof HTMLInputElement) {
                hidden.value = event.currentTarget.checked ? "true" : "false";
              }
              event.currentTarget.form?.requestSubmit();
            }}
          />
          <span className="task-text">{task.text}</span>
        </label>
      </form>
      <div className="task-actions">
        <details className="task-edit">
          <summary>Edit</summary>
          <form action={editAction} className="task-edit-form" aria-busy={editPending}>
            <input type="hidden" name="listId" value={listId} />
            <input type="hidden" name="itemId" value={task.id} />
            <div className="field">
              <label htmlFor={`edit-${task.id}`}>Task</label>
              <input key={task.text} id={`edit-${task.id}`} name="text" type="text" autoComplete="off" defaultValue={task.text} />
            </div>
            {editState.message ? (
              <p className="form-success" role="status">
                {editState.message}
              </p>
            ) : null}
            <button className="button-primary" type="submit" disabled={editPending}>
              {editPending ? "Saving…" : "Save task"}
            </button>
          </form>
        </details>
        <form action={deleteAction}>
          <input type="hidden" name="listId" value={listId} />
          <input type="hidden" name="itemId" value={task.id} />
          <button className="button-danger" type="submit" disabled={deletePending}>
            {deletePending ? "Deleting…" : "Delete"}
          </button>
        </form>
      </div>
      {error ? (
        <p className="form-alert task-error" role="alert">
          {error}
        </p>
      ) : null}
    </li>
  );
}
