// Set up costly text and motion effects shortly before they can be seen.
// A keyboard jump must also activate them before the focused content paints.
export function whenNearViewport(element: HTMLElement, prepare: () => void) {
  if (typeof IntersectionObserver === 'undefined') {
    prepare();
    return () => {};
  }
  let pending = true;
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) activate();
  }, {rootMargin: '360px 0px'});
  function cancel() {
    pending = false;
    observer.disconnect();
    element.removeEventListener('focusin', activate);
  }
  function activate() {
    if (!pending) return;
    cancel();
    if (element.isConnected) prepare();
  }
  element.addEventListener('focusin', activate);
  observer.observe(element);
  return cancel;
}
