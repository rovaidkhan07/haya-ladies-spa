export type ApiEnvelope<T> =
  | { ok: true; data: T }
  | { ok: false; error?: { code?: string; message?: string } };

export async function readApiJson<T>(response: Response): Promise<ApiEnvelope<T>> {
  const value: unknown = await response.json();
  if (!value || typeof value !== "object" || !("ok" in value)) {
    throw new Error("The server returned an invalid response.");
  }
  return value as ApiEnvelope<T>;
}
