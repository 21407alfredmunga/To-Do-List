# Protected workspace routes

`/lists` and `/lists/[listId]` require a verified session. Signed-out visitors are redirected to `/login`. The folder name does not protect data by itself; each mutation and database policy also enforces ownership.
