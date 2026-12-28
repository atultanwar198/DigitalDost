export async function readPlaceForm(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return request.formData();
  }

  const body: unknown = await request.json();
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("Invalid place data.");
  }

  const form = new FormData();
  Object.entries(body).forEach(([key, value]) => {
    if (value !== undefined) form.set(key, value === null ? "" : String(value));
  });
  return form;
}
