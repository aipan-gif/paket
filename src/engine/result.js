export const done = (...events) => ({ ok: true, reason: "", events });
export const fail = reason => ({ ok: false, reason, events: [] });
