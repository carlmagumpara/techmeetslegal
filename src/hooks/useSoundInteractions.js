import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSound } from '../context/SoundContext.jsx';

const INTERACTIVE =
  'a, button, input, textarea, select, label, [data-scene], [role="button"]';
const TEXT_NODES = 'h1, h2, h3, h4, h5, h6, p, li, label, button, a';

/**
 * Wires hover / click cues and reveal cues for newly shown content.
 * Scrollytelling scenes dispatch `elsa:scenechange`; ordinary pages use an
 * IntersectionObserver.
 */
export function useSoundInteractions() {
  const { cue } = useSound();
  const { pathname } = useLocation();

  useEffect(() => {
    let lastHoverAt = 0;

    const onPointerOver = (event) => {
      // The control panel plays its own feedback.
      if (event.target instanceof Element && event.target.closest('[data-sound-control]')) return;
      const target =
        event.target instanceof Element ? event.target.closest(INTERACTIVE) : null;
      if (!target) return;
      // Ignore movement between children of the same interactive element.
      if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return;
      const now = performance.now();
      if (now - lastHoverAt < 70) return;
      lastHoverAt = now;
      cue('hover');
    };

    const onClick = (event) => {
      if (event.target instanceof Element && event.target.closest('[data-sound-control]')) return;
      cue('click');
    };

    const onSceneChange = () => cue('reveal');

    document.addEventListener('pointerover', onPointerOver);
    document.addEventListener('click', onClick);
    window.addEventListener('elsa:scenechange', onSceneChange);

    return () => {
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('click', onClick);
      window.removeEventListener('elsa:scenechange', onSceneChange);
    };
  }, [cue]);

  // Ordinary pages reveal content while scrolling: cue once per text node.
  useEffect(() => {
    if (document.querySelector('.skrollr-body')) return undefined;

    const scope = document.querySelector('main') || document.body;
    const nodes = Array.from(scope.querySelectorAll(TEXT_NODES)).filter(
      (node) => Boolean((node.textContent || '').trim()),
    );

    if (!nodes.length || typeof IntersectionObserver === 'undefined') return undefined;

    const revealed = new WeakSet();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || revealed.has(entry.target)) return;
          revealed.add(entry.target);
          cue('reveal');
        });
      },
      { threshold: 0.5 },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [pathname, cue]);
}
