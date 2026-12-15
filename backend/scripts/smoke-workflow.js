/**
 * Smoke test for the new learning-workflow endpoints. Run against a local
 * dev server (http://localhost:5000) with the demo seed data present.
 */
const BASE = "http://localhost:5000/api";

async function call(method, path, { token, body } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // non-JSON body (shouldn't happen for our API)
  }
  return { status: response.status, payload };
}

function show(label, result) {
  const body = JSON.stringify(result.payload)?.slice(0, 220);
  console.log(`${result.status}  ${label}  ${body}`);
}

async function main() {
  const login = await call("POST", "/auth/login", {
    body: { email: "alex@demo.elysian.com", password: "Password123!" },
  });
  if (login.status !== 200) throw new Error(`login failed: ${login.status}`);
  const token = login.payload.data.token;
  const admin = await call("POST", "/auth/login", {
    body: { email: "admin@elysian.com", password: process.env.ADMIN_PASSWORD || "" },
  });
  const adminToken = admin.status === 200 ? admin.payload.data.token : null;
  console.log(`student login: ${login.status}, admin login: ${admin.status}`);

  const LESSON = 5; // preview lesson in course 9

  // ---- bookmarks (idempotent add, list, delete) ----
  show("POST /bookmark (first)", await call("POST", "/bookmark", { token, body: { lessonId: LESSON } }));
  show("POST /bookmark (again)", await call("POST", "/bookmark", { token, body: { lessonId: LESSON } }));
  show("GET  /bookmark", await call("GET", "/bookmark", { token }));
  show("DELETE /bookmark/:id", await call("DELETE", `/bookmark/${LESSON}`, { token }));
  show("DELETE /bookmark/:id (missing)", await call("DELETE", `/bookmark/${LESSON}`, { token }));

  // ---- notes (create, list, update, delete) ----
  const created = await call("POST", `/lesson/${LESSON}/notes`, { token, body: { content: "Smoke-test note" } });
  show("POST /lesson/:id/notes", created);
  show("GET  /lesson/:id/notes", await call("GET", `/lesson/${LESSON}/notes`, { token }));
  const noteId = created.payload?.data?.id;
  if (noteId) {
    show("PATCH /note/:id", await call("PATCH", `/note/${noteId}`, { token, body: { content: "Updated note" } }));
    show("DELETE /note/:id", await call("DELETE", `/note/${noteId}`, { token }));
    show("DELETE /note/:id (missing)", await call("DELETE", `/note/${noteId}`, { token }));
  }

  // ---- profile ----
  show("PATCH /user/me", await call("PATCH", "/user/me", { token, body: { headline: "Learning React", bio: "Smoke test bio" } }));
  show("GET  /user/me", await call("GET", "/user/me", { token }));

  // ---- notifications ----
  show("GET  /notification", await call("GET", "/notification?page=1&limit=5", { token }));
  if (adminToken) {
    show("POST /notification (admin broadcast)", await call("POST", "/notification", { token: adminToken, body: { title: "Maintenance tonight", audience: "students" } }));
    show("GET  /notification (after broadcast)", await call("GET", "/notification?unreadOnly=true", { token }));
    show("POST /notification/read-all", await call("POST", "/notification/read-all", { token }));
  } else {
    console.log("admin login failed — skipping broadcast test");
  }

  // ---- certificates ----
  show("GET  /certificate/mine", await call("GET", "/certificate/mine", { token }));
  show("POST /certificate (not eligible)", await call("POST", "/certificate", { token, body: { courseId: 9 } }));
  show("GET  /certificate/verify/bogus", await call("GET", "/certificate/verify/ELY-XXXX-XXXX-XXXX"));

  // ---- auth gating ----
  show("GET  /bookmark (no token)", await call("GET", "/bookmark"));
  show("POST /notification (student, forbidden)", await call("POST", "/notification", { token, body: { title: "nope" } }));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
