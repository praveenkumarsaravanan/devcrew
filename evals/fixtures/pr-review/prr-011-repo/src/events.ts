type Handler = (payload: unknown) => Promise<void>;

const handlers = new Map<string, Handler[]>();

export const events = {
  subscribe(topic: string, handler: Handler) {
    handlers.set(topic, [...(handlers.get(topic) ?? []), handler]);
  },
  async publish(topic: string, payload: unknown) {
    for (const handler of handlers.get(topic) ?? []) {
      await handler(payload);
    }
  },
};
