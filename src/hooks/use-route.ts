import { useEffect, useEffectEvent, useState } from 'react';
import { flushSync } from 'react-dom';

import { prefersLessMotion } from '@/lib/motion';

type Route = { screen: 'films' | 'run' } | { screen: 'film'; id: string };

export const RUN_HASH = '#run';

function parseHash(hash: string): Route {
  if (hash === RUN_HASH) return { screen: 'run' };
  // Earlier versions had "edit" and "ready" screens for what is now one.
  const film = /^#(?:film|edit|ready)\/([^/]+)$/.exec(hash);
  return film ? { screen: 'film', id: film[1] } : { screen: 'films' };
}

/** Adds a history entry, so the phone's back button returns to the film list. */
export const pushHash = (hash: string) => history.pushState({ fromApp: true }, '', hash);

/**
 * Slides between screens where the browser can. The change itself never waits for the slide.
 * `flood` grows the live bar into the tank instead, in `src/styles.css`.
 */
function slide(direction: 'forward' | 'back' | 'flood', change: () => void) {
  if (!document.startViewTransition || prefersLessMotion() || document.visibilityState !== 'visible') {
    change();
    return;
  }
  document.documentElement.dataset.slide = direction;
  document.startViewTransition(() => flushSync(change));
}

/** Keeps the screen in the URL hash, so back buttons and reloads work. */
export function useRoute() {
  const [route, setRoute] = useState(() => parseHash(location.hash));

  function show(hash: string) {
    setRoute(parseHash(hash));
    scrollTo(0, 0);
  }

  const read = useEffectEvent((event: PopStateEvent) => {
    const change = () => show(location.hash);
    // After a swipe back, the phone has already moved the screens.
    if (event.hasUAVisualTransition) change();
    else slide('back', change);
  });

  useEffect(() => {
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);

  function open(hash: string, direction: 'forward' | 'flood' = 'forward') {
    pushHash(hash);
    slide(direction, () => show(hash));
  }

  return {
    route,
    openRun: (direction: 'forward' | 'flood') => open(RUN_HASH, direction),
    openFilm: (id: string) => open(`#film/${id}`),
    /** The run takes the film screen's place, so going back from it returns to the films. */
    filmToRun() {
      history.replaceState(history.state, '', RUN_HASH);
      setRoute({ screen: 'run' });
    },
    back() {
      if (history.state?.fromApp) {
        history.back();
        return;
      }
      history.replaceState(null, '', location.pathname);
      slide('back', () => setRoute({ screen: 'films' }));
    },
  };
}
