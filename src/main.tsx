import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/sofia-sans/index.css';
import '@fontsource-variable/sofia-sans-extra-condensed/index.css';
import './styles.css';
import { isReady } from './domain/run';
import { createSession } from './session';
import { loadProfiles, loadRun, phoneStore, saveProfiles, saveRun, type Notice } from './storage';
import { App } from './ui/App';
import { pushHash, RUN_HASH } from './ui/useRoute';

let notices: Notice[] = [];
let render = () => {};

function setNotices(next: Notice[]) {
  notices = next;
  render();
}
const notify = (notice: Notice) => {
  if (!notices.includes(notice)) setNotices([...notices, notice]);
};

const store = phoneStore(() => notify('not-saving'));
const savedProfiles = loadProfiles(store, Date.now());
const savedRun = loadRun(store, Date.now());
if (savedProfiles.notice) notify(savedProfiles.notice);
if (savedRun.notice) notify(savedRun.notice);

const session = createSession(savedRun.run, (run) => saveRun(store, run));
if (savedRun.run && !isReady(savedRun.run) && location.hash !== RUN_HASH) pushHash(RUN_HASH);

const root = createRoot(document.getElementById('root')!);
render = () =>
  root.render(
    <StrictMode>
      <App
        session={session}
        savedProfiles={savedProfiles.profiles}
        saveProfiles={(profiles) => saveProfiles(store, profiles)}
        notices={notices}
        onDismissNotice={(dismissed) => setNotices(notices.filter((notice) => notice !== dismissed))}
      />
    </StrictMode>,
  );
render();
