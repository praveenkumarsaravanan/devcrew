// JSON over HTTP. Throws on a non-2xx response.
export const http = {
  async post(path: string, body: unknown): Promise<unknown> {
    const res = await fetch(process.env.SERVICES_URL + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`POST ${path} failed: ${res.status}`);
    return res.json();
  },
};
