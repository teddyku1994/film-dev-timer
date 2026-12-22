import { useEffect, useState } from 'react';

type Route = { screen: 'films' | 'run' } | { screen: 'edit' | 'ready'; id: string };

export const RUN_HASH = '#run';

function parseHash(hash: string): Route {
  if (hash === RUN_HASH) return { screen: 'run' };
  const film = /^#(edit|ready)\/(.+)$/.exec(hash);
  return film ? { screen: film[1] === 'edit' ? 'edit' : 'ready', id: film[2] } : { screen: 'films' };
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
    openReady: (id: string) => open(`#ready/${id}`),
    openEditor: (id: string) => open(`#edit/${id}`),
    /** The run takes the ready screen's place, so going back from it returns to the films. */
    readyToRun() {
      history.replaceState(history.state, '', RUN_HASH);
      setRoute({ screen: 'run' });
    },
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
