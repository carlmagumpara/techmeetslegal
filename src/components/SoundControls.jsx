import { useState } from 'react';
import { useSound } from '../context/SoundContext.jsx';

function SpeakerIcon({ muted }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0 fill-none stroke-current stroke-2"
      aria-hidden="true"
    >
      <path d="M4 9v6h4l5 4V5L8 9H4z" strokeLinejoin="round" />
      {muted ? (
        <path d="M17 9l4 6m0-6l-4 6" strokeLinecap="round" />
      ) : (
        <>
          <path d="M16.5 8.5a5 5 0 0 1 0 7" strokeLinecap="round" />
          <path d="M19 6a8.5 8.5 0 0 1 0 12" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

function SwitchRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-white/10 py-2 last:border-b-0">
      <div>
        <p className="font-oswald text-[15px] leading-none text-white">{label}</p>
        <p className="mt-1 text-[11px] leading-snug text-white/60">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
          checked ? 'bg-gold' : 'bg-white/25'
        }`}
      >
        <span
          className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white transition-all ${
            checked ? 'left-[23px]' : 'left-[3px]'
          }`}
        />
      </button>
    </div>
  );
}

/** Floating, site-styled panel for the sound cues. */
export default function SoundControls() {
  const { settings, toggle, setVolume, setTransition } = useSound();
  const [open, setOpen] = useState(false);
  const anyOn =
    settings.reveal || settings.interaction || settings.transition === 'button';

  return (
    <div data-sound-control className="fixed bottom-4 right-4 z-[99999] font-oswald">
      {open && (
        <div
          role="group"
          aria-label="Settings"
          className="absolute bottom-[52px] right-0 w-[290px] max-w-[calc(100vw-2rem)] border-2 border-gold bg-ink/95 p-4 shadow-2xl backdrop-blur-sm"
        >
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[18px] font-bold text-gold">SETTINGS</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close sound settings"
              className="cursor-pointer text-[20px] leading-none text-white/70 hover:text-white"
            >
              &times;
            </button>
          </div>

          <div className="border-b border-white/10 pb-3">
            <p className="font-oswald text-[15px] leading-none text-white">Scene transition</p>
            <p className="mt-1 text-[11px] leading-snug text-white/60">
              How you move between scenes in the stories.
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Scene transition">
              {[
                { value: 'scroll', label: 'On scroll', hint: 'Scroll / swipe' },
                { value: 'button', label: 'On click', hint: 'Lock scrolling' },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={settings.transition === option.value}
                  onClick={() => setTransition(option.value)}
                  className={`cursor-pointer border px-2 py-2 text-left transition-colors ${
                    settings.transition === option.value
                      ? 'border-gold bg-gold/20 text-gold'
                      : 'border-white/30 text-white hover:border-gold'
                  }`}
                >
                  <span className="block text-[13px] leading-none font-bold">{option.label}</span>
                  <span className="mt-1 block text-[10px] text-white/60">{option.hint}</span>
                </button>
              ))}
            </div>
          </div>

          <SwitchRow
            label="Reveal sounds"
            description="A soft cue when a new scene or text appears."
            checked={settings.reveal}
            onChange={() => toggle('reveal')}
          />
          <SwitchRow
            label="Hover & click"
            description="Subtle feedback when you interact with elements."
            checked={settings.interaction}
            onChange={() => toggle('interaction')}
          />

          <div className="mt-3">
            <label htmlFor="sound-volume" className="text-[13px] text-white/80">
              Volume: {Math.round(settings.volume * 100)}%
            </label>
            <input
              id="sound-volume"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.volume}
              onChange={(event) => setVolume(event.target.value)}
              className="mt-1 h-2 w-full cursor-pointer accent-gold"
            />
          </div>
        </div>
      )}

      <button
        type="button"
        aria-expanded={open}
        aria-label="Settings"
        onClick={() => setOpen((previous) => !previous)}
        className="flex cursor-pointer items-center gap-2 rounded-full border-2 border-gold bg-ink px-4 py-2 text-[14px] font-bold text-white shadow-lg transition-colors hover:bg-brand-darker"
      >
        <SpeakerIcon muted={!anyOn} />
        SETTINGS
        {anyOn && <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />}
      </button>
    </div>
  );
}
