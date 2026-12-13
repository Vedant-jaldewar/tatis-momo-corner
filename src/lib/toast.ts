type Listener = (message: string) => void;
const listeners = new Set<Listener>();

export function subscribeToast(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function showToast(message: string) {
  listeners.forEach((fn) => fn(message));
}
