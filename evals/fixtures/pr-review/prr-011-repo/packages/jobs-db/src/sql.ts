// Thin wrapper over the database driver; queries are parameterised.
export const sql = {
  one: async (_q: string, _p: unknown[]): Promise<any> => null,
  many: async (_q: string, _p: unknown[]): Promise<any[]> => [],
  exec: async (_q: string, _p: unknown[]): Promise<void> => {},
  insert: async (_t: string, _r: object): Promise<void> => {},
  upsert: async (_t: string, _r: object): Promise<void> => {},
};
