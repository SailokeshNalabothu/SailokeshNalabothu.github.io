export type ThemeMode = 'dark' | 'light';

export function getCurrentTheme(): ThemeMode {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.classList.contains('light') ? 'light' : 'dark';
}

export function setTheme(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (mode === 'light') {
    root.classList.add('light');
    root.classList.remove('dark');
  } else {
    root.classList.remove('light');
    root.classList.add('dark');
  }
  try {
    localStorage.setItem('sl-theme', mode);
  } catch {
    // Ignore storage errors in restricted contexts
  }
  window.dispatchEvent(new CustomEvent('sl:theme-change', { detail: { theme: mode } }));
}

export function toggleTheme(): ThemeMode {
  const next: ThemeMode = getCurrentTheme() === 'light' ? 'dark' : 'light';
  setTheme(next);
  return next;
}

export function toggleThemeWithTransition(originEl?: HTMLElement | null): ThemeMode {
  const next: ThemeMode = getCurrentTheme() === 'light' ? 'dark' : 'light';
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };

  if (reduceMotion || typeof doc.startViewTransition !== 'function') {
    setTheme(next);
    return next;
  }

  const root = document.documentElement;
  let x = window.innerWidth - 48;
  let y = 32;
  if (originEl) {
    const rect = originEl.getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + rect.height / 2;
  }

  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  root.style.setProperty('--theme-x', `${Math.round(x)}px`);
  root.style.setProperty('--theme-y', `${Math.round(y)}px`);
  root.style.setProperty('--theme-r', `${Math.ceil(maxRadius)}px`);
  root.classList.add('theme-transitioning');

  const transition = doc.startViewTransition(() => {
    setTheme(next);
  });

  transition.finished.finally(() => {
    root.classList.remove('theme-transitioning');
  });

  return next;
}
