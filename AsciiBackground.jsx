/*!
 * <AsciiBackground /> — GPU-accelerated real-life wood ASCII background for React.
 * Requires wood-presets.js in the same folder and `asciify-engine` installed:
 *   npm i asciify-engine
 * Next.js App Router: add 'use client'; as the first line.
 *
 * Usage (either as an absolute background layer OR wrapping children):
 *   <section style={{ position: 'relative', minHeight: '100vh' }}>
 *     <AsciiBackground species="teak" />
 *     <h1 style={{ position: 'relative', zIndex: 1 }}>Living Timber</h1>
 *   </section>
 *
 *   // Or as a self-contained wrapper:
 *   <AsciiBackground species="zebrawood" clear="h1" style={{ minHeight: 320 }}>
 *     <h1>Living Timber</h1>
 *   </AsciiBackground>
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { createWoodBackground } from './wood-presets.js';

function detectDarkTheme() {
  if (typeof document === 'undefined') return false;
  const root = document.documentElement;
  const body = document.body;
  return (
    root.dataset.theme === 'dark' ||
    root.classList.contains('dark') ||
    Boolean(body && (body.dataset.theme === 'dark' || body.classList.contains('dark')))
  );
}

const AsciiBackground = forwardRef(function AsciiBackground(
  {
    species = 'teak',
    colorMode = 'species',
    theme = 'auto',
    finish = 'plain',
    charset,
    cellSize,
    speed = 1,
    interactive = true,
    lightStrength = 0.85,
    grainScale = 1,
    clear = false,
    opacity = 0.95,
    zIndex = 0,
    className = '',
    style,
    children,
  },
  ref
) {
  const el = useRef(null);
  const bg = useRef(null);
  const mounted = useRef(false);

  const resolvedTheme = theme === 'auto' ? (detectDarkTheme() ? 'dark' : 'light') : theme;

  useEffect(() => {
    bg.current = createWoodBackground(el.current, {
      species,
      colorMode,
      theme: resolvedTheme,
      finish,
      charset,
      cellSize,
      speed,
      interactive,
      lightStrength,
      grainScale,
      clear,
      opacity,
    });
    return () => {
      bg.current?.destroy();
      bg.current = null;
      mounted.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (theme !== 'auto' || typeof MutationObserver === 'undefined') return undefined;
    const sync = () => bg.current?.setTheme(detectDarkTheme() ? 'dark' : 'light');
    const mo = new MutationObserver(sync);
    const attributeFilter = ['class', 'data-theme', 'data-mode'];
    mo.observe(document.documentElement, { attributes: true, attributeFilter });
    if (document.body) mo.observe(document.body, { attributes: true, attributeFilter });
    return () => mo.disconnect();
  }, [theme]);

  useImperativeHandle(
    ref,
    () => ({
      setSpecies: (s) => bg.current?.setSpecies(s),
      setColorMode: (m) => bg.current?.setColorMode(m),
      setTheme: (t) => bg.current?.setTheme(t),
      update: (o) => bg.current?.update(o),
      play: () => bg.current?.play(),
      pause: () => bg.current?.pause(),
      pulse: (opts) => bg.current?.handle?.field?.pulse?.(opts),
    }),
    []
  );

  useEffect(() => {
    if (!mounted.current) return;
    bg.current?.setSpecies(species);
  }, [species]);

  useEffect(() => {
    if (!mounted.current) return;
    bg.current?.setColorMode(colorMode);
  }, [colorMode]);

  useEffect(() => {
    if (!mounted.current) return;
    bg.current?.setTheme(resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    if (!mounted.current) return;
    bg.current?.update({
      finish,
      charset,
      ...(cellSize != null ? { cellSize } : {}),
      speed,
      interactive,
      lightStrength,
      grainScale,
      clear,
      opacity,
    });
  }, [finish, charset, cellSize, speed, interactive, lightStrength, grainScale, clear, opacity]);

  useEffect(() => {
    mounted.current = true;
  }, []);

  if (children !== undefined && children !== null) {
    return (
      <div
        ref={el}
        className={className}
        style={{ position: 'relative', isolation: 'isolate', overflow: 'hidden', ...style }}
      >
        <div style={{ position: 'relative', zIndex: zIndex + 1 }}>{children}</div>
      </div>
    );
  }

  return (
    <div
      ref={el}
      className={className}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex,
        pointerEvents: 'none',
        overflow: 'hidden',
        ...style,
      }}
    />
  );
});

export default AsciiBackground;
