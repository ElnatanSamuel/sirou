import { vi } from "vitest";
import { writable } from "svelte/store";

const pageStore = writable({
  url: new URL("http://localhost/"),
  params: {},
  route: { id: null },
  status: 200,
  error: null,
  data: {},
  form: null,
});

export const page = {
  subscribe: pageStore.subscribe,
  set: pageStore.set,
  update: pageStore.update,
};

export const navigating = writable(null);
export const updated = writable(false);
