(function () {
  try {
    var key = 'mcw_theme_v1';
    var stored = window.localStorage.getItem(key);
    var pref = stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
    var systemDark =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolved = pref === 'system' ? (systemDark ? 'dark' : 'light') : pref;
    var root = document.documentElement;
    if (resolved === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dataset.theme = resolved;
  } catch (_err) {
    // Ignore restricted storage/matchMedia environments
  }
})();
