/*
 * Runs in the head before first paint. Motion is opt-in: the root element gets `motion-full`
 * only while the visitor has not asked for reduced motion, and the class follows the setting
 * when it changes while the page is open.
 */
export const motionPreferenceScript = `(function () {
  var query = window.matchMedia('(prefers-reduced-motion: reduce)');
  function apply() {
    document.documentElement.classList.toggle('motion-full', !query.matches);
  }
  apply();
  query.addEventListener('change', apply);
})();`;
