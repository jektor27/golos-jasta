(function () {
  'use strict';

  var dataEl = document.getElementById('lyrics-data');
  var panel = document.getElementById('lyrics-panel');
  var titleEl = document.getElementById('lyrics-panel-title');
  var bodyEl = document.getElementById('lyrics-panel-body');
  var noteEl = document.getElementById('lyrics-panel-note');
  if (!dataEl || !panel || !titleEl || !bodyEl || !noteEl) return;

  var data = {};
  try { data = JSON.parse(dataEl.textContent || '{}'); } catch (e) { return; }

  var links = Array.prototype.slice.call(document.querySelectorAll('.track-lyrics-link[data-lyrics]'));
  if (!links.length) return;

  function setActive(slug) {
    links.forEach(function (a) {
      var on = a.getAttribute('data-lyrics') === slug;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  function openLyrics(slug, opts) {
    var item = data[slug];
    if (!item) return false;
    titleEl.textContent = item.title || 'Текст песни';
    bodyEl.textContent = item.lyrics || '';
    noteEl.innerHTML = item.noteHtml || '';
    panel.classList.add('is-open');
    setActive(slug);

    if (opts && opts.updateHash) {
      var hash = '#' + slug + '-text';
      if (history.replaceState) history.replaceState(null, '', hash);
      else location.hash = hash;
    }
    if (opts && opts.scroll) {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      panel.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    }
    return true;
  }

  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var slug = a.getAttribute('data-lyrics');
      if (!slug || !data[slug]) return;
      e.preventDefault();
      openLyrics(slug, { updateHash: true, scroll: true });
    });
  });

  function fromHash() {
    var h = (location.hash || '').replace(/^#/, '');
    if (!h) return;
    var m = h.match(/^(.+)-text$/);
    if (m && data[m[1]]) {
      openLyrics(m[1], { updateHash: false, scroll: false });
    }
  }

  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
