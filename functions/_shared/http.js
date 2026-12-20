import { isAdmin } from "./auth.js";

export function jsonResponse(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

export async function requireAdmin(request, env) {
  if (await isAdmin(request, env)) return null;
  return jsonResponse({ success: false, error: "Kërkohet hyrja e administratorit." }, 401);
}
