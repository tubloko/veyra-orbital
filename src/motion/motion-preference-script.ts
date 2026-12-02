/*
 * Runs in the head before first paint. Motion is opt-in: the root element gets `motion-full`
 * only while the visitor has not asked for reduced motion, and the class follows the setting
 * when it changes while the page is open.
 *
 * Revealed content starts hidden under `motion-full`. If no Reveal has started observing after
 * four seconds, because React never hydrated, `reveal-stalled` makes the content visible.
 */
export const motionPreferenceScript = `(function () {
  var root = document.documentElement;
  var query = window.matchMedia('(prefers-reduced-motion: reduce)');
  function apply() {
    root.classList.toggle('motion-full', !query.matches);
  }
  apply();
  query.addEventListener('change', apply);
  window.setTimeout(function () {
    if (!root.hasAttribute('data-reveal-observing')) {
      root.classList.add('reveal-stalled');
    }
  }, 4000);
})();`;
