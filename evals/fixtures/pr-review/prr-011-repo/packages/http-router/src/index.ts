type Handler = (req: any, res: any) => Promise<void>;
const routes: { method: string; path: string; handler: Handler }[] = [];

export const router = {
  get: (path: string, handler: Handler) => routes.push({ method: 'GET', path, handler }),
  post: (path: string, handler: Handler) => routes.push({ method: 'POST', path, handler }),
  patch: (path: string, handler: Handler) => routes.push({ method: 'PATCH', path, handler }),
  routes,
};
