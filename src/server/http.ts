export function json<T>(data: T, init?: ResponseInit) {
  return Response.json(data, init);
}

export async function readJson<T>(request: Request): Promise<T> {
  return (await request.json()) as T;
}
