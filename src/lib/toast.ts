export function notify(message: string) {
  window.dispatchEvent(new CustomEvent('mootube:toast', { detail: message }));
}
