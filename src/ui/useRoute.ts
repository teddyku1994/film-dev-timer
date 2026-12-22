import { useEffect, useState } from 'react';

type Route = { screen: 'films' } | { screen: 'film'; id: string } | { screen: 'run' };

export const RUN_HASH = '#run';
const FILM_PREFIX = '#film/';

function parseHash(hash: string): Route {
  if (hash === RUN_HASH) return { screen: 'run' };
  if (hash.startsWith(FILM_PREFIX)) return { screen: 'film', id: hash.slice(FILM_PREFIX.length) };
  return { screen: 'films' };
}

/** Adds a history entry, so the phone's back button returns to the film list. */
export const pushHash = (hash: string) => history.pushState({ fromApp: true }, '', hash);

/** Keeps the screen in the URL hash, so back buttons and reloads work. */
export function useRoute() {
  const [route, setRoute] = useState(() => parseHash(location.hash));

  useEffect(() => {
    const read = () => setRoute(parseHash(location.hash));
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);

  function open(hash: string) {
    pushHash(hash);
    setRoute(parseHash(hash));
  }

  return {
    route,
    openRun: () => open(RUN_HASH),
    openFilm: (id: string) => open(FILM_PREFIX + id),
    back() {
      if (history.state?.fromApp) {
        history.back();
        return;
      }
      history.replaceState(null, '', location.pathname);
      setRoute({ screen: 'films' });
    },
  };
}
