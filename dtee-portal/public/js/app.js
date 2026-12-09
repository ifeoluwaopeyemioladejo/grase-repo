'use strict';
// Progressive enhancement only; every page works without JavaScript.
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-print]');
  if (t) { e.preventDefault(); window.print(); return; }
  var b = e.target.closest('[data-back]');
  if (b && window.history.length > 1) { e.preventDefault(); window.history.back(); }
});
document.addEventListener('change', function (e) {
  if (e.target.matches('[data-autosubmit]')) e.target.form.submit();
});
