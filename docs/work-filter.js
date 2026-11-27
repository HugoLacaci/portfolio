/* Work grid filters: All / Web / Desktop / Games & ROM hacks / Game design.
   The buttons stay hidden without JS, so the full grid is the fallback. */
(function () {
  var bar = document.querySelector('.work-filters');
  var grid = document.querySelector('.work-grid');
  if (!bar || !grid) return;
  var cards = grid.querySelectorAll('.work-card[data-cat]');
  var label = document.querySelector('#work .section-head .label');
  var total = cards.length;
  var words = ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty'];
  function count(n) { return (words[n] || n) + (n === 1 ? ' project' : ' projects'); }

  function apply(cat) {
    var shown = 0;
    Array.prototype.forEach.call(cards, function (c) {
      var on = cat === 'all' || c.getAttribute('data-cat') === cat;
      c.hidden = !on;
      if (on) { shown++; c.classList.add('is-in'); }
    });
    grid.classList.toggle('is-filtered', cat !== 'all');
    Array.prototype.forEach.call(bar.querySelectorAll('[data-filter]'), function (b) {
      var on = b.getAttribute('data-filter') === cat;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (label) label.textContent = count(cat === 'all' ? total : shown);
  }

  bar.addEventListener('click', function (e) {
    var b = e.target.closest('[data-filter]');
    if (b) apply(b.getAttribute('data-filter'));
  });
  bar.hidden = false;
})();
