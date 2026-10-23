'use client';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface ThemeTransitionOrigin {
  x: number;
  y: number;
}

/**
 * Reads the user's stored theme preference from localStorage.
 * Defaults to 'system' if not explicitly configured.
 */
export function getThemePreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    const stored = localStorage.getItem('bricky_theme');
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch (_) {}
  return 'system';
}

/**
 * Resolves a preference ('light', 'dark', or 'system') into the actual visual mode ('light' | 'dark').
 * When called without an argument, returns the active visual state of the document.
 */
export function getResolvedTheme(pref?: ThemePreference): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  if (pref === 'dark') return 'dark';
  if (pref === 'light') return 'light';
  if (pref === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  // If no explicit preference argument is provided, inspect current DOM state first
  if (typeof document !== 'undefined' && document.documentElement) {
    if (document.documentElement.classList.contains('dark')) return 'dark';
    if (document.documentElement.getAttribute('data-theme') === 'dark') return 'dark';
  }

  const preference = getThemePreference();
  if (preference === 'dark') return 'dark';
  if (preference === 'light') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Synchronously mutates the root DOM classes and data attributes for the given theme.
 */
function mutateDOMTheme(preference: ThemePreference, resolved: 'light' | 'dark') {
  if (typeof document === 'undefined') return;

  try {
    if (preference === 'system') {
      localStorage.removeItem('bricky_theme');
    } else {
      localStorage.setItem('bricky_theme', preference);
    }
  } catch (_) {}

  const root = document.documentElement;
  if (resolved === 'dark') {
    root.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
  } else {
    root.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
  }

  // Notify all listening components
  window.dispatchEvent(
    new CustomEvent('themechange', {
      detail: { preference, resolved },
    })
  );
}

/**
 * Computes exact click origin coordinates from a MouseEvent,
 * centering on the target element for symmetrical circular ripples.
 */
export function getOriginFromEvent(e?: React.MouseEvent): ThemeTransitionOrigin | undefined {
  if (!e) return undefined;
  
  const target = e.currentTarget as HTMLElement | null;
  if (target && typeof target.getBoundingClientRect === 'function') {
    const rect = target.getBoundingClientRect();
    return {
      x: Math.round(rect.left + rect.width / 2),
      y: Math.round(rect.top + rect.height / 2),
    };
  }

  if (e.clientX !== 0 || e.clientY !== 0) {
    return { x: Math.round(e.clientX), y: Math.round(e.clientY) };
  }

  return undefined;
}

/**
 * Ultra-smooth, zero-flicker theme setter with GPU-accelerated circular reveal.
 */
export async function setThemePreference(
  preference: ThemePreference,
  origin?: ThemeTransitionOrigin
): Promise<void> {
  if (typeof window === 'undefined') return;

  const resolved = getResolvedTheme(preference);

  // If user prefers reduced motion, skip view transitions
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    mutateDOMTheme(preference, resolved);
    return;
  }

  // Modern Native View Transition API (Chromium, Edge, Safari 18+)
  if (
    typeof document !== 'undefined' &&
    'startViewTransition' in document &&
    typeof (document as any).startViewTransition === 'function'
  ) {
    const root = document.documentElement;

    try {
      // 1. Lock live DOM CSS transitions during snapshot creation and reveal to prevent
      // background animations from causing a visual snap when snapshots drop.
      root.classList.add('theme-transition-lock');

      if (!origin) {
        root.classList.add('theme-fade-transition');
      }

      const transition = (document as any).startViewTransition(() => {
        mutateDOMTheme(preference, resolved);
      });

      if (origin && typeof transition.ready?.then === 'function') {
        await transition.ready;

        const x = origin.x;
        const y = origin.y;
        // Add +2px subpixel buffer to ensure 100% viewport coverage on high-DPI screens
        const endRadius = Math.ceil(
          Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
          )
        ) + 2;

        // Run buttery-smooth Apple fluid deceleration curve with forwards fill
        const anim = root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 460,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards',
            pseudoElement: '::view-transition-new(root)',
          }
        );

        // 2. Wait for animation to finish completely (with safety timeout for throttled tabs)
        await Promise.race([
          anim.finished,
          new Promise((resolve) => setTimeout(resolve, 550)),
        ]).catch(() => {});

        // 3. Race transition teardown with safety timeout
        if (transition.finished) {
          await Promise.race([
            transition.finished,
            new Promise((resolve) => setTimeout(resolve, 120)),
          ]).catch(() => {});
        }
      } else if (transition && typeof transition.finished?.then === 'function') {
        await Promise.race([
          transition.finished,
          new Promise((resolve) => setTimeout(resolve, 450)),
        ]).catch(() => {});
      }

      // 4. Wait for next animation frame so the browser compositor paints the settled DOM
      await Promise.race([
        new Promise((resolve) => requestAnimationFrame(resolve)),
        new Promise((resolve) => setTimeout(resolve, 40)),
      ]);
      return;
    } catch (_) {
      // Fall through to cleanup
    } finally {
      // 5. Always clean up transition lock classes safely
      root.classList.remove('theme-transition-lock', 'theme-fade-transition');
    }
  }

  // Fallback for browsers without View Transition API
  const root = document.documentElement;
  root.classList.add('theme-transitioning');
  mutateDOMTheme(preference, resolved);

  await new Promise<void>((resolve) => {
    window.setTimeout(() => {
      root.classList.remove('theme-transitioning');
      resolve();
    }, 340);
  });
}
