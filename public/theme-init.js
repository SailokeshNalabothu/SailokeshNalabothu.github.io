(function () {
  function initDocumentState() {
    var root = document.documentElement;
    try {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduce) {
        root.classList.add('js');
      } else {
        root.classList.remove('js');
      }
      var stored = localStorage.getItem('sl-theme');
      var prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
      var theme = stored || (prefersLight ? 'light' : 'dark');
      if (theme === 'light') {
        root.classList.add('light');
        root.classList.remove('dark');
      } else {
        root.classList.remove('light');
        root.classList.add('dark');
      }
    } catch (_) {
      root.classList.add('dark');
    }
  }
  initDocumentState();
  document.addEventListener('astro:after-swap', initDocumentState);
})();
