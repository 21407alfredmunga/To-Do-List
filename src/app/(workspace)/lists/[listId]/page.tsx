import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddItemForm } from "@/features/items/add-item-form";
import { TaskRow } from "@/features/items/task-row";
import { DeleteListButton } from "@/features/lists/delete-list-button";
import { getList } from "@/features/lists/queries";
import { RenameListForm } from "@/features/lists/rename-list-form";
import { openCountLabel, parseListId } from "@/features/lists/validation";

export const metadata: Metadata = { title: "List · To-Do List" };

export default async function ListDetailPage({ params }: { params: Promise<{ listId: string }> }) {
  const { listId } = await params;
  const parsed = parseListId(listId);
  if (!parsed.ok) notFound();

  const result = await getList(parsed.id);
  if (result.error) {
    return (
      <p className="form-alert" role="alert">
        {result.error}
      </p>
    );
  }
  const list = result.list;
  if (!list) notFound();

  return (
    <>
      <p className="back-link">
        <Link href="/lists">Back to your lists</Link>
      </p>
      <h1>{list.name}</h1>
      <p className="muted">{openCountLabel(list.openCount)}</p>
      <section className="panel list-gap" aria-labelledby="tasks-title">
        <h2 id="tasks-title" className="task-heading">
          Tasks
        </h2>
        <AddItemForm listId={list.id} />
        {list.items.length === 0 ? (
          <p className="empty-state">No tasks yet. Add one to get started.</p>
        ) : (
          <ul className="task-list">
            {list.items.map((task) => (
              <TaskRow key={task.id} listId={list.id} task={task} />
            ))}
          </ul>
        )}
      </section>
      <RenameListForm listId={list.id} name={list.name} />
      <DeleteListButton listId={list.id} listName={list.name} />
    </>
  );
}
