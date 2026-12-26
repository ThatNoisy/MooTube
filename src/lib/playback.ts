let autoplayPending = false;

/** Ask the next watch page to start playing as soon as it is ready. */
export function requestAutoplay() {
  autoplayPending = true;
}

/** Read and clear the pending autoplay request. Called when a watch page mounts. */
export function consumeAutoplay(): boolean {
  const value = autoplayPending;
  autoplayPending = false;
  return value;
}
