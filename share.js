/*
 * Кнопка «Поделиться» на странице песен.
 * Копирует ссылку на трек. Если браузер умеет системное «поделиться» —
 * на телефоне предлагает его, но ссылка всё равно остаётся в буфере.
 */
(function () {
  'use strict';

  var RESET_MS = 2600;
  var timers = new WeakMap();

  function toast(message) {
    var el = document.querySelector('.share-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'share-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('is-on'); }, 2400);
  }

  function copyPlain(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; })
        .catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  function mark(button, label, copied) {
    if (!button.dataset.label) button.dataset.label = button.textContent;
    button.textContent = label;
    button.classList.toggle('is-copied', !!copied);
    clearTimeout(timers.get(button));
    timers.set(button, setTimeout(function () {
      button.textContent = button.dataset.label;
      button.classList.remove('is-copied');
    }, RESET_MS));
  }

  document.addEventListener('click', function (event) {
    var button = event.target.closest('.track-share');
    if (!button) return;
    event.preventDefault();

    var url = button.dataset.url || location.href;
    var title = button.dataset.title || document.title;
    var text = title + ' — ' + url;

    copyPlain(text).then(function (ok) {
      if (ok) {
        mark(button, 'Ссылка скопирована ✓', true);
        toast('Ссылка на трек в буфере обмена');
      } else {
        mark(button, 'Скопируй адрес ниже', false);
        toast(url);
        window.prompt('Скопируй ссылку на трек:', url);
      }
      if (ok && navigator.share) {
        navigator.share({ title: title, url: url }).catch(function () {});
      }
    });
  });
})();
