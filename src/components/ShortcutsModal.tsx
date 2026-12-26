import { useEffect, useRef } from 'react';
import { Keyboard, X } from 'lucide-react';

const SHORTCUT_GROUPS = [
  {
    title: 'Playback',
    note: 'On a watch page',
    items: [
      { keys: ['Space', 'K'], label: 'Play or pause' },
      { keys: ['J'], label: 'Back 10 seconds' },
      { keys: ['L'], label: 'Forward 10 seconds' },
      { keys: ['←', '→'], label: 'Seek 5 seconds' },
      { keys: ['M'], label: 'Mute or unmute' },
      { keys: ['N'], label: 'Play the next video' },
    ],
  },
  {
    title: 'Cinema',
    note: 'On a watch page',
    items: [
      { keys: ['F'], label: 'Fullscreen' },
      { keys: ['T'], label: 'Theater mode' },
      { keys: ['Z'], label: 'Focus mode' },
      { keys: ['Esc'], label: 'Leave focus or theater' },
    ],
  },
  {
    title: 'Anywhere',
    note: 'Outside a text box',
    items: [
      { keys: ['/'], label: 'Jump to the search bar' },
      { keys: ['?'], label: 'Open this shortcut sheet' },
    ],
  },
];

export function ShortcutsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    document.body.classList.add('modal-open');
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    closeRef.current?.focus();

    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="shortcuts-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
        data-modal="open"
      >
        <header className="modal-head">
          <div className="modal-title-wrap">
            <span className="modal-title-icon">
              <Keyboard size={20} />
            </span>
            <div>
              <p className="modal-kicker">Hands on the keyboard</p>
              <h2 id="shortcuts-title">Keyboard shortcuts</h2>
            </div>
          </div>
          <button ref={closeRef} type="button" className="modal-close" aria-label="Close shortcuts" onClick={onClose}>
            <X size={20} />
          </button>
        </header>

        <p className="modal-intro">Less clicking, more watching. Shortcuts pause while you type.</p>

        <div className="shortcut-groups">
          {SHORTCUT_GROUPS.map((group) => (
            <div className="shortcut-group" key={group.title}>
              <div className="shortcut-group-head">
                <h3>{group.title}</h3>
                <span>{group.note}</span>
              </div>
              <ul>
                {group.items.map((item) => (
                  <li key={item.label}>
                    <span className="shortcut-keys">
                      {item.keys.map((key) => (
                        <kbd key={key}>{key}</kbd>
                      ))}
                    </span>
                    <span className="shortcut-desc">{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <footer className="modal-foot">
          <span>
            <kbd>Esc</kbd> closes this sheet.
          </span>
          <span className="modal-foot-motto">mootube. Premium watching, free.</span>
        </footer>
      </section>
    </div>
  );
}
