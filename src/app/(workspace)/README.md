# Protected workspace routes

M1 adds a verified-session boundary; M2 adds `/lists` and `/lists/[listId]`. Signed-out visitors must be redirected to `/login`. This folder name does not protect data by itself; each mutation and database policy must also enforce ownership.
