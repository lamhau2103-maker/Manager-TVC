import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { loadProfileForUser, useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import './LoginLamp.css';

interface LoginLampProps {
  onRevealDashboard: () => void;
  onTransitionComplete: () => void;
}

interface DustMote {
  left: number;
  top: number;
  size: number;
  duration: number;
  dx: number;
  dy: number;
}

const BASE_CORD = 114;
const MAX_PULL = 88;
const DETENT_PULL = 42;
const BEAD_COUNT = 17;

function isNetworkError(err: unknown): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return true;
  if (!err) return false;
  const msg =
    typeof err === 'string'
      ? err
      : typeof (err as { message?: unknown }).message === 'string'
      ? (err as { message: string }).message
      : '';
  const status = (err as { status?: number }).status;
  if (status === 0) return true;
  return /failed to fetch|networkerror|network request failed|load failed|fetch failed|err_connection|timeout/i.test(
    msg
  );
}

export const LoginLamp: React.FC<LoginLampProps> = ({
  onRevealDashboard,
  onTransitionComplete,
}) => {
  const { applyAuthenticatedSession } = useAuth();
  const { t } = useLanguage();

  const [isOn, setIsOn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginOk, setLoginOk] = useState(false);
  const [bloomPhase, setBloomPhase] = useState<'idle' | 'expand' | 'fade'>('idle');
  const [bloomCoords, setBloomCoords] = useState({ x: 0, y: 0, r: 1800 });

  // DOM refs
  const stageRef = useRef<HTMLDivElement | null>(null);
  const lampRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);
  const chainWireRef = useRef<SVGPathElement | null>(null);
  const beadRefs = useRef<(SVGCircleElement | null)[]>([]);
  const ferruleRef = useRef<SVGCircleElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const userInputRef = useRef<HTMLInputElement | null>(null);
  const passInputRef = useRef<HTMLInputElement | null>(null);

  const coneRef = useRef<HTMLDivElement | null>(null);
  const ambientRef = useRef<HTMLDivElement | null>(null);
  const bulbLitRef = useRef<HTMLDivElement | null>(null);
  const rimLitRef = useRef<SVGGElement | null>(null);
  const filamentLitRef = useRef<SVGGElement | null>(null);

  // Mutable animation & audio refs
  const isOnRef = useRef(false);
  const scaleRef = useRef(1);
  const dirRef = useRef(1);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const dragRef = useRef({
    active: false,
    x0: 0,
    y0: 0,
    pull: 0,
    moved: 0,
    toggled: false,
  });
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);

  // Spring physics state for curved bead chain + brass finial + pendulum lamp
  const physicsRef = useRef({
    cx: 0,
    cy: BASE_CORD,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: BASE_CORD,
    angle: 0,
    angVel: 0,
  });

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const prefersReducedMotion = useCallback(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  // Paint the articulated SVG cord wire, spherical metallic beads, brass ferrule, and turned finial knob
  const paintPhysics = useCallback(() => {
    const p = physicsRef.current;
    const svgCenterX = 70;
    const startY = 0;
    const endX = svgCenterX + p.cx;
    const endY = Math.max(40, p.cy);

    // Quadratic curve control point gives authentic gravity + tension sag when pulled sideways
    const ctrlX = svgCenterX + p.cx * 0.32 - p.angle * 1.4;
    const ctrlY = endY * 0.56;

    if (chainWireRef.current) {
      chainWireRef.current.setAttribute(
        'd',
        `M ${svgCenterX} ${startY} Q ${ctrlX.toFixed(2)} ${ctrlY.toFixed(2)} ${endX.toFixed(
          2
        )} ${endY.toFixed(2)}`
      );
    }

    // Evaluate quadratic Bezier B(t) so every brass bead stays circular and evenly spaced
    for (let i = 0; i < BEAD_COUNT; i++) {
      const bead = beadRefs.current[i];
      if (!bead) continue;
      const t = (i + 0.8) / (BEAD_COUNT + 0.8);
      const mt = 1 - t;
      const bx = mt * mt * svgCenterX + 2 * mt * t * ctrlX + t * t * endX;
      const by = mt * mt * startY + 2 * mt * t * ctrlY + t * t * endY;
      bead.setAttribute('cx', bx.toFixed(2));
      bead.setAttribute('cy', by.toFixed(2));
    }

    if (ferruleRef.current) {
      ferruleRef.current.setAttribute('cx', endX.toFixed(2));
      ferruleRef.current.setAttribute('cy', endY.toFixed(2));
    }

    if (knobRef.current) {
      // Tangent vector at t=1 for realistic finial weight hang angle
      const tanX = endX - ctrlX;
      const tanY = Math.max(12, endY - ctrlY);
      const tangentDeg = (Math.atan2(tanX, tanY) * 180) / Math.PI;
      const totalDeg = Math.max(-24, Math.min(24, -tangentDeg * 0.75 + p.vx * 0.35));
      knobRef.current.style.transform = `translate3d(${p.cx.toFixed(2)}px, ${endY.toFixed(
        2
      )}px, 0) rotate(${totalDeg.toFixed(2)}deg)`;
    }

    if (lampRef.current) {
      lampRef.current.style.transform = `rotate(${p.angle.toFixed(3)}deg)`;
    }
  }, []);

  const ensurePhysicsLoop = useCallback(() => {
    if (rafRef.current !== null) return;

    let lastTime = performance.now();

    const step = (now: number) => {
      const dtMs = Math.min(32, Math.max(4, now - lastTime));
      lastTime = now;
      const dt = dtMs / 16.6667;
      const p = physicsRef.current;
      const reduced = prefersReducedMotion();

      if (reduced && !dragRef.current.active) {
        p.cx = p.tx;
        p.cy = p.ty;
        p.vx = 0;
        p.vy = 0;
        p.angle = 0;
        p.angVel = 0;
        paintPhysics();
        rafRef.current = null;
        return;
      }

      // Cord spring dynamics (tighter response while user holds knob, natural elastic rebound on release)
      const isDragging = dragRef.current.active;
      const kX = isDragging ? 0.38 : 0.19;
      const kY = isDragging ? 0.44 : 0.24;
      const damp = isDragging ? 0.62 : 0.84;

      p.vx = (p.vx + (p.tx - p.cx) * kX * dt) * Math.pow(damp, dt);
      p.vy = (p.vy + (p.ty - p.cy) * kY * dt) * Math.pow(damp, dt);

      // Subtle lateral coupling from lamp pendulum swing into hanging brass finial
      if (!isDragging) {
        p.vx -= p.angVel * 0.28 * dt;
      }

      p.cx += p.vx * dt;
      p.cy += p.vy * dt;

      // Lamp fixture pendulum spring dynamics
      const dragTorque = isDragging ? p.cx * 0.011 : 0;
      const restoring = -0.024 * p.angle + dragTorque;
      p.angVel = (p.angVel + restoring * dt) * Math.pow(0.952, dt);
      p.angle += p.angVel * dt;

      paintPhysics();

      const settled =
        !isDragging &&
        Math.abs(p.cx - p.tx) < 0.08 &&
        Math.abs(p.cy - p.ty) < 0.08 &&
        Math.abs(p.vx) < 0.08 &&
        Math.abs(p.vy) < 0.08 &&
        Math.abs(p.angle) < 0.02 &&
        Math.abs(p.angVel) < 0.02;

      if (settled) {
        p.cx = p.tx;
        p.cy = p.ty;
        p.vx = 0;
        p.vy = 0;
        p.angle = 0;
        p.angVel = 0;
        paintPhysics();
        rafRef.current = null;
        return;
      }

      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [paintPhysics, prefersReducedMotion]);

  // Initial resting geometry paint + clean teardown
  useEffect(() => {
    paintPhysics();
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [paintPhysics]);

  // Generate 18 dust motes drifting softly inside the light beam
  const dustMotes = useMemo<DustMote[]>(() => {
    const list: DustMote[] = [];
    for (let i = 0; i < 18; i++) {
      const y = 256 + Math.random() * 410;
      const half = (y - 210) * 0.38 + 24;
      list.push({
        left: 400 + (Math.random() * 2 - 1) * half,
        top: y,
        size: 1.6 + Math.random() * 1.4,
        duration: 4.5 + Math.random() * 5,
        dx: Math.random() * 28 - 14,
        dy: Math.random() * 36 - 18,
      });
    }
    return list;
  }, []);

  // Detect touch / coarse pointer devices
  const isTouchDevice = useCallback(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(pointer: coarse)').matches ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0
    );
  }, []);

  // Keep stage scale stable when mobile virtual keyboard shrinks viewport height;
  // only recompute on mount, orientation change, or genuine width change.
  const baseViewportRef = useRef({ width: 0, height: 0, portrait: true });

  useEffect(() => {
    const computeScale = (force = false) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const portrait = h >= w;
      const prev = baseViewportRef.current;

      const widthChanged = Math.abs(w - prev.width) > 20;
      const orientationChanged = prev.width > 0 && portrait !== prev.portrait;
      const heightGrew = h > prev.height + 20;
      const keyboardLikelyOpen =
        !force &&
        !widthChanged &&
        !orientationChanged &&
        prev.height > 0 &&
        h < prev.height - 80 &&
        isTouchDevice();

      if (keyboardLikelyOpen) {
        return;
      }

      if (force || prev.width === 0 || widthChanged || orientationChanged || heightGrew) {
        baseViewportRef.current = { width: w, height: h, portrait };
      } else if (!isTouchDevice()) {
        baseViewportRef.current = { width: w, height: h, portrait };
      }

      const refW = baseViewportRef.current.width || w;
      const refH = baseViewportRef.current.height || h;
      const s = Math.min(1, refH / 840, refW / 440);
      scaleRef.current = s;
      if (stageRef.current) {
        stageRef.current.style.setProperty('--lamp-s', String(s));
      }
    };

    const handleResize = () => computeScale(false);
    const handleOrientation = () => {
      window.setTimeout(() => computeScale(true), 120);
    };

    computeScale(true);
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientation);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientation);
    };
  }, [isTouchDevice]);

  // Keep focused login inputs cleanly visible above virtual keyboard on touch devices
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    const updateKeyboardLift = () => {
      if (!stageRef.current) return;
      const baseH = baseViewportRef.current.height || window.innerHeight;
      const kbHeight = Math.max(0, baseH - vv.height);
      const isEditingInput =
        document.activeElement === userInputRef.current ||
        document.activeElement === passInputRef.current;

      if (kbHeight > 110 && isEditingInput && isTouchDevice()) {
        const cardRect = cardRef.current?.getBoundingClientRect();
        const visibleBottom = vv.offsetTop + vv.height - 16;
        if (cardRect && cardRect.bottom > visibleBottom) {
          const currentShift = parseFloat(
            stageRef.current.style.getPropertyValue('--lamp-kb-y') || '0'
          );
          const extraShift = cardRect.bottom - visibleBottom;
          const nextShift = Math.min(340, Math.max(0, currentShift + extraShift));
          stageRef.current.style.setProperty('--lamp-kb-y', `${nextShift}px`);
        }
      } else if (kbHeight < 80) {
        stageRef.current.style.setProperty('--lamp-kb-y', '0px');
      }
    };

    vv.addEventListener('resize', updateKeyboardLift);
    vv.addEventListener('scroll', updateKeyboardLift);
    return () => {
      vv.removeEventListener('resize', updateKeyboardLift);
      vv.removeEventListener('scroll', updateKeyboardLift);
    };
  }, [isTouchDevice]);

  // Web Audio synthesizer
  const getAudioContext = useCallback((): AudioContext | null => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  const tone = useCallback(
    (
      type: OscillatorType,
      f0: number,
      f1: number,
      dur: number,
      vol: number,
      delay = 0
    ) => {
      const ac = getAudioContext();
      if (!ac) return;
      try {
        const o = ac.createOscillator();
        const g = ac.createGain();
        const t = ac.currentTime + delay;
        o.type = type;
        o.connect(g);
        g.connect(ac.destination);
        o.frequency.setValueAtTime(f0, t);
        o.frequency.exponentialRampToValueAtTime(f1, t + dur);
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.start(t);
        o.stop(t + dur);
      } catch {
        // Ignore audio errors on restricted devices
      }
    },
    [getAudioContext]
  );

  const snd = useCallback(
    (k: 'pull' | 'on' | 'off' | 'err' | 'ok') => {
      if (k === 'pull') {
        tone('square', 900, 180, 0.03, 0.07);
        tone('square', 700, 150, 0.04, 0.06, 0.07);
      }
      if (k === 'on') {
        tone('sawtooth', 100, 95, 0.5, 0.035, 0.1);
        tone('sine', 2400, 1800, 0.25, 0.03, 0.1);
      }
      if (k === 'off') {
        tone('triangle', 200, 60, 0.08, 0.12, 0.05);
      }
      if (k === 'err') {
        tone('sawtooth', 150, 100, 0.25, 0.12);
      }
      if (k === 'ok') {
        tone('sine', 520, 520, 0.18, 0.1);
        tone('sine', 780, 780, 0.3, 0.1, 0.15);
      }
    },
    [tone]
  );

  // Bulb, inner dome & cone warm incandescent flicker
  const flick = useCallback((frames: number[], duration: number) => {
    const els: (Element | null)[] = [
      coneRef.current,
      ambientRef.current,
      bulbLitRef.current,
      rimLitRef.current,
      filamentLitRef.current,
    ];
    els.forEach((el) => {
      if (el && typeof (el as HTMLElement).animate === 'function') {
        (el as HTMLElement).animate({ opacity: frames }, { duration });
      }
    });
  }, []);

  const triggerShake = useCallback(() => {
    const card = cardRef.current;
    if (!card) return;
    card.classList.remove('lamp-shake');
    void card.offsetWidth;
    card.classList.add('lamp-shake');
  }, []);

  const toggleLamp = useCallback(() => {
    if (loginOk) return;
    const nextOn = !isOnRef.current;
    isOnRef.current = nextOn;
    setIsOn(nextOn);
    snd('pull');
    snd(nextOn ? 'on' : 'off');

    // Add gentle natural pendulum kick from switch pull torque
    dirRef.current *= -1;
    physicsRef.current.angVel += dirRef.current * 0.44;
    ensurePhysicsLoop();

    if (nextOn) {
      flick([0, 0.9, 0.14, 1, 0.28, 0.85, 0.2, 1, 0.65, 1], 980);
      if (!isTouchDevice()) {
        scheduleTimer(() => {
          if (isOnRef.current) {
            userInputRef.current?.focus();
          }
        }, 1700);
      }
    } else if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
      stageRef.current?.style.setProperty('--lamp-kb-y', '0px');
    }
  }, [ensurePhysicsLoop, flick, isTouchDevice, loginOk, scheduleTimer, snd]);

  const tug = useCallback(() => {
    const p = physicsRef.current;
    p.tx = 1.5;
    p.ty = BASE_CORD + 36;
    p.vy = 6;
    ensurePhysicsLoop();

    scheduleTimer(() => {
      if (!dragRef.current.active) {
        p.tx = 0;
        p.ty = BASE_CORD;
        ensurePhysicsLoop();
      }
    }, 115);

    toggleLamp();
  }, [ensurePhysicsLoop, scheduleTimer, toggleLamp]);

  // Pointer drag handlers for pull-cord knob with 2D smooth curved spring
  const handleKnobPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (loginOk) return;
    dragRef.current = {
      active: true,
      x0: e.clientX,
      y0: e.clientY,
      pull: 0,
      moved: 0,
      toggled: false,
    };
    knobRef.current?.setPointerCapture(e.pointerId);
    ensurePhysicsLoop();
    e.preventDefault();
  };

  const handleKnobPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const scale = scaleRef.current || 1;
    const rawDx = (e.clientX - dragRef.current.x0) / scale;
    const rawDy = (e.clientY - dragRef.current.y0) / scale;

    // Soft curve clamp for lateral drag & smooth vertical extension
    const dx = Math.max(-28, Math.min(28, rawDx * 0.65));
    const pullY = Math.max(-4, Math.min(MAX_PULL, rawDy));

    dragRef.current.pull = pullY;
    dragRef.current.moved = Math.max(dragRef.current.moved, Math.hypot(rawDx, rawDy));

    physicsRef.current.tx = dx;
    physicsRef.current.ty = BASE_CORD + pullY;
    ensurePhysicsLoop();

    // Mechanical detent click triggers smoothly once pull crosses switch threshold
    if (!dragRef.current.toggled && pullY >= DETENT_PULL) {
      dragRef.current.toggled = true;
      physicsRef.current.vy -= 4.5; // crisp mechanical snap feel
      toggleLamp();
    }
  };

  const handleKnobRelease = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    const moved = dragRef.current.moved;
    const alreadyToggled = dragRef.current.toggled;
    dragRef.current.pull = 0;

    if (moved < 6 && !alreadyToggled) {
      tug();
      return;
    }

    physicsRef.current.tx = 0;
    physicsRef.current.ty = BASE_CORD;
    ensurePhysicsLoop();
  };

  const handleKnobKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      tug();
    }
  };

  // Real Supabase Auth sign-in
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || loginOk) return;

    const cleanUser = username.trim().toLowerCase();
    if (!cleanUser || !password) {
      snd('err');
      flick([1, 0.15, 1, 0.3, 1], 450);
      setErrorMsg(t.login.invalidCreds);
      triggerShake();
      passInputRef.current?.select();
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const signInEmail = cleanUser.includes('@') ? cleanUser : `${cleanUser}@tvc.local`;
      const { data, error } = await supabase.auth.signInWithPassword({
        email: signInEmail,
        password,
      });

      if (error || !data.session || !data.user) {
        snd('err');
        flick([1, 0.15, 1, 0.3, 1], 450);
        setErrorMsg(
          isNetworkError(error)
            ? t.login.networkError
            : t.login.invalidCreds
        );
        triggerShake();
        passInputRef.current?.select();
        setIsSubmitting(false);
        return;
      }

      // Load user profile from `profiles` table
      const profile = await loadProfileForUser(data.user);
      applyAuthenticatedSession(data.session, profile);

      // Success feedback + seamless circular light-bloom transition from bulb
      snd('ok');
      flick([1, 0.55, 1], 350);
      setLoginOk(true);
      setErrorMsg('');

      // Compute exact bulb center coordinates on screen
      const bulbRect = bulbLitRef.current?.getBoundingClientRect();
      const bx = bulbRect ? bulbRect.left + bulbRect.width / 2 : window.innerWidth / 2;
      const by = bulbRect ? bulbRect.top + bulbRect.height / 2 : window.innerHeight * 0.25;
      const maxX = Math.max(bx, window.innerWidth - bx);
      const maxY = Math.max(by, window.innerHeight - by);
      const maxRadius = Math.ceil(Math.hypot(maxX, maxY)) + 48;
      setBloomCoords({ x: bx, y: by, r: maxRadius });

      // Step 1: let success checkmark draw & bulb intensify briefly, then launch 0.8s circular light bloom
      scheduleTimer(() => {
        setBloomPhase('expand');

        // Step 2: once light fills the screen (~800ms), mount dashboard underneath & fade out bloom veil
        scheduleTimer(() => {
          onRevealDashboard();
          setBloomPhase('fade');

          // Step 3: unmount LoginLamp only after fade-out completes
          scheduleTimer(() => {
            onTransitionComplete();
          }, 420);
        }, 800);
      }, 550);
    } catch (err) {
      snd('err');
      flick([1, 0.15, 1, 0.3, 1], 450);
      setErrorMsg(
        isNetworkError(err)
          ? t.login.networkError
          : t.login.invalidCreds
      );
      triggerShake();
      passInputRef.current?.select();
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div
        className={`lamp-scene${isOn ? ' lamp-on' : ''}${
          bloomPhase === 'expand' ? ' lamp-blooming' : ''
        }${bloomPhase === 'fade' ? ' lamp-fading-out' : ''}`}
      >
        {/* Top-right Bilingual Flag Switcher */}
        <div
          className="fixed z-50"
          style={{
            top: 'max(14px, env(safe-area-inset-top, 0px))',
            right: 'max(14px, env(safe-area-inset-right, 0px))',
          }}
        >
          <LanguageSwitcher variant="dark" compactOnMobile />
        </div>

        <div className="lamp-ambient" ref={ambientRef} />

        <div className="lamp-stage" ref={stageRef}>
          {/* Dust motes in light beam */}
          <div className="lamp-dust">
            {dustMotes.map((m, idx) => (
              <span
                key={idx}
                style={
                  {
                    left: `${m.left}px`,
                    top: `${m.top}px`,
                    width: `${m.size}px`,
                    height: `${m.size}px`,
                    '--lamp-d': `${m.duration}s`,
                    '--lamp-dx': `${m.dx}px`,
                    '--lamp-dy': `${m.dy}px`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          {/* Realistic Hanging Industrial Pendant Lamp */}
          <div className="lamp-fixture" ref={lampRef}>
            {/* Soft Volumetric Light Beam */}
            <div className="lamp-cone-wrap">
              <div className="lamp-cone" ref={coneRef} />
            </div>

            {/* Illuminated Glass Bulb Halo (exact target center for circular bloom transition) */}
            <div className="lamp-bulb-lit" ref={bulbLitRef} />

            {/* High-Detail Pendant Fixture SVG: Braided Cord + Turned Brass Collar + Dome Shade + Edison Bulb */}
            <svg
              className="lamp-fixture-svg"
              viewBox="0 0 260 280"
              width="260"
              height="280"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                {/* Braided fabric cable */}
                <linearGradient id="lamp-cable-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#090c12" />
                  <stop offset="35%" stopColor="#2c3442" />
                  <stop offset="70%" stopColor="#161b24" />
                  <stop offset="100%" stopColor="#080a0f" />
                </linearGradient>

                {/* Turned antique brushed brass */}
                <linearGradient id="lamp-brass-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#463313" />
                  <stop offset="22%" stopColor="#b99043" />
                  <stop offset="42%" stopColor="#f3da96" />
                  <stop offset="68%" stopColor="#997128" />
                  <stop offset="100%" stopColor="#35250b" />
                </linearGradient>

                {/* Gunmetal anodized crown collar */}
                <linearGradient id="lamp-crown-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#0a0d12" />
                  <stop offset="30%" stopColor="#3c4658" />
                  <stop offset="56%" stopColor="#1c222d" />
                  <stop offset="100%" stopColor="#080a0f" />
                </linearGradient>

                {/* Sculpted spun-metal dome exterior */}
                <linearGradient id="lamp-shade-ext" x1="0.08" y1="0.05" x2="0.95" y2="0.85">
                  <stop offset="0%" stopColor="#12161f" />
                  <stop offset="26%" stopColor="#343d4d" />
                  <stop offset="52%" stopColor="#1a202b" />
                  <stop offset="82%" stopColor="#0e1218" />
                  <stop offset="100%" stopColor="#06080c" />
                </linearGradient>

                {/* Specular sheen along outer dome shoulder */}
                <linearGradient id="lamp-shade-sheen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                  <stop offset="65%" stopColor="rgba(255,255,255,0.04)" />
                  <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </linearGradient>

                {/* Concave dome interior (unlit brushed bronze-slate) */}
                <radialGradient id="lamp-inner-off" cx="0.5" cy="0.35" r="0.65">
                  <stop offset="0%" stopColor="#221e1a" />
                  <stop offset="60%" stopColor="#141314" />
                  <stop offset="100%" stopColor="#090a0d" />
                </radialGradient>

                {/* Concave dome interior (lit warm brushed champagne-gold reflection) */}
                <radialGradient id="lamp-inner-lit" cx="0.5" cy="0.35" r="0.62">
                  <stop offset="0%" stopColor="#fff9e2" />
                  <stop offset="32%" stopColor="#ffdf94" />
                  <stop offset="68%" stopColor="#de9635" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#7a4510" stopOpacity="0.4" />
                </radialGradient>

                {/* Edison glass bulb body */}
                <radialGradient id="lamp-glass-off" cx="0.4" cy="0.35" r="0.68">
                  <stop offset="0%" stopColor="rgba(255, 245, 220, 0.20)" />
                  <stop offset="55%" stopColor="rgba(160, 148, 128, 0.12)" />
                  <stop offset="92%" stopColor="rgba(45, 42, 36, 0.45)" />
                  <stop offset="100%" stopColor="rgba(255, 244, 214, 0.28)" />
                </radialGradient>

                <radialGradient id="lamp-glass-lit" cx="0.5" cy="0.46" r="0.56">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="36%" stopColor="#fff3c8" stopOpacity="0.96" />
                  <stop offset="72%" stopColor="#ffc762" stopOpacity="0.86" />
                  <stop offset="100%" stopColor="#ff9b2f" stopOpacity="0.68" />
                </radialGradient>

                <filter id="lamp-filament-blur" x="-60%" y="-60%" width="220%" height="220%">
                  <feGaussianBlur stdDeviation="2.4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* 1. Braided suspension cable */}
              <rect x="127.7" y="0" width="4.6" height="104" fill="url(#lamp-cable-grad)" />
              <path
                d="M128 8 L132 12 M128 18 L132 22 M128 28 L132 32 M128 38 L132 42 M128 48 L132 52 M128 58 L132 62 M128 68 L132 72 M128 78 L132 82 M128 88 L132 92 M128 98 L132 102"
                stroke="rgba(255,255,255,0.09)"
                strokeWidth="0.9"
              />

              {/* 2. Strain-relief bushing & stepped turned-brass socket neck */}
              <path d="M124 98 H136 L138 106 H122 Z" fill="url(#lamp-crown-grad)" />
              <rect x="119" y="106" width="22" height="6.5" rx="2" fill="url(#lamp-brass-grad)" />
              <rect x="116" y="112.5" width="28" height="4" rx="1.5" fill="url(#lamp-brass-grad)" />
              <path
                d="M113 116.5 H147 C150 120 153 124 156 127.5 H104 C107 124 110 120 113 116.5 Z"
                fill="url(#lamp-crown-grad)"
              />

              {/* 3. Concave interior bowl of the shade (visible from slightly below eye level) */}
              <ellipse
                cx="130"
                cy="209.5"
                rx="105"
                ry="13.5"
                fill="url(#lamp-inner-off)"
                stroke="#1c222c"
                strokeWidth="1.2"
              />
              {/* Warm champagne-gold interior reflection when switched ON */}
              <g ref={rimLitRef} className="lamp-rim-lit-svg">
                <ellipse
                  cx="130"
                  cy="209.5"
                  rx="104"
                  ry="12.8"
                  fill="url(#lamp-inner-lit)"
                />
                <ellipse
                  cx="130"
                  cy="210"
                  rx="104.5"
                  ry="13"
                  stroke="rgba(255, 224, 150, 0.72)"
                  strokeWidth="1.3"
                />
              </g>

              {/* 4. Internal porcelain socket + seamless brass pull-switch eyelet collar inside rim */}
              <rect x="120" y="196" width="20" height="8" rx="3" fill="#20232a" />
              <rect x="119" y="201" width="22" height="5" rx="1.5" fill="url(#lamp-brass-grad)" />

              {/* Seamless brass pull-switch nozzle anchored cleanly under the right inner socket flange */}
              <g>
                <rect
                  x="171.5"
                  y="197"
                  width="9"
                  height="7"
                  rx="2"
                  fill="url(#lamp-brass-grad)"
                />
                <path
                  d="M172 203.5 H180 L178.4 209 H173.6 Z"
                  fill="url(#lamp-brass-grad)"
                />
                <circle cx="176" cy="209.2" r="2.1" fill="#d9b45e" stroke="#4f3912" strokeWidth="0.6" />
              </g>

              {/* 5. Edison / ST64 Glass Tear-Drop Bulb */}
              <g>
                {/* E27 threaded brass collar */}
                <rect x="121.5" y="204.5" width="17" height="7" rx="2" fill="url(#lamp-brass-grad)" />
                <path
                  d="M122 207 H138 M122 209.5 H138"
                  stroke="rgba(55,36,8,0.6)"
                  strokeWidth="0.9"
                />

                {/* Glass tear-drop envelope (unlit transparent smoky glass) */}
                <path
                  d="M122.5 211 C122 217, 111 225, 110 238 C109 253, 118.5 264, 130 264 C141.5 264, 151 253, 150 238 C149 225, 138 217, 137.5 211 Z"
                  fill="url(#lamp-glass-off)"
                  stroke="rgba(255, 240, 210, 0.28)"
                  strokeWidth="1.05"
                />

                {/* Glass interior pinch stem & support wires (subtle when off) */}
                <path
                  d="M128 211 L128.5 224 L131.5 224 L132 211"
                  stroke="rgba(210, 215, 225, 0.22)"
                  strokeWidth="1"
                />
                <path
                  d="M128.5 224 L123 231 M131.5 224 L137 231"
                  stroke="rgba(200, 200, 210, 0.3)"
                  strokeWidth="0.8"
                />
                {/* Unlit tungsten filament hairpin */}
                <path
                  d="M123 231 C122 239, 124.5 247, 127.5 247 C129.2 247, 130 241, 130 237 C130 241, 130.8 247, 132.5 247 C135.5 247, 138 239, 137 231"
                  stroke="rgba(180, 158, 122, 0.45)"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Lit glass volumetric fill + glowing incandescent tungsten filament */}
                <g ref={filamentLitRef} className="lamp-bulb-svg-lit">
                  <path
                    d="M122.5 211 C122 217, 111 225, 110 238 C109 253, 118.5 264, 130 264 C141.5 264, 151 253, 150 238 C149 225, 138 217, 137.5 211 Z"
                    fill="url(#lamp-glass-lit)"
                  />
                  <path
                    d="M123 231 C122 239, 124.5 247, 127.5 247 C129.2 247, 130 241, 130 237 C130 241, 130.8 247, 132.5 247 C135.5 247, 138 239, 137 231"
                    stroke="#ffffff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#lamp-filament-blur)"
                  />
                </g>

                {/* Crisp glass specular curve highlight */}
                <path
                  d="M116.5 229 C114 235, 113.5 243, 116.5 250"
                  stroke="rgba(255, 255, 255, 0.42)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <circle cx="118.5" cy="224" r="1.1" fill="rgba(255,255,255,0.45)" />
              </g>

              {/* 6. Sculpted Outer Bell / Dome Shade Shell (layered cleanly over socket & top of rim) */}
              <path
                d="M104 127.5 C76 130, 38 156, 25 206 C24.2 208.8, 25.5 211, 28 211 C58 202, 202 202, 232 211 C234.5 211, 235.8 208.8, 235 206 C222 156, 184 130, 156 127.5 Z"
                fill="url(#lamp-shade-ext)"
              />
              {/* Soft curved outer shoulder studio reflection */}
              <path
                d="M106 131 C82 136, 52 161, 41 198 C50 197, 58 197, 65 197 C73 163, 94 140, 113 131 Z"
                fill="url(#lamp-shade-sheen)"
              />
              {/* Subtle rolled metallic lower lip border */}
              <path
                d="M25.5 208.5 C58 200, 202 200, 234.5 208.5"
                stroke="rgba(255, 255, 255, 0.14)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M25.5 209.5 C58 201, 202 201, 234.5 209.5"
                className="lamp-shade-lip-warm"
                stroke="rgba(255, 212, 132, 0.48)"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>

            {/* Seamless Articulated Pull-Chain & Turned-Brass Finial anchored directly at internal nozzle (dx: +46px, y: 209px) */}
            <div className="lamp-cord-anchor">
              <svg
                className="lamp-chain-svg"
                viewBox="0 0 140 260"
                width="140"
                height="260"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="lamp-bead-grad" cx="0.34" cy="0.3" r="0.68">
                    <stop offset="0%" stopColor="#fff0be" />
                    <stop offset="45%" stopColor="#d1a64a" />
                    <stop offset="100%" stopColor="#4f3910" />
                  </radialGradient>
                </defs>
                {/* Thin inner tensile brass/bronze wire */}
                <path
                  ref={chainWireRef}
                  d={`M 70 0 Q 70 ${(BASE_CORD * 0.56).toFixed(1)} 70 ${BASE_CORD}`}
                  stroke="#82652a"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Spherical metallic ball-chain beads */}
                {Array.from({ length: BEAD_COUNT }).map((_, i) => (
                  <circle
                    key={i}
                    ref={(el) => {
                      beadRefs.current[i] = el;
                    }}
                    cx="70"
                    cy={(((i + 0.8) / (BEAD_COUNT + 0.8)) * BASE_CORD).toFixed(2)}
                    r="2.05"
                    fill="url(#lamp-bead-grad)"
                  />
                ))}
                {/* Jump ring connecting chain to brass finial cap */}
                <circle
                  ref={ferruleRef}
                  cx="70"
                  cy={BASE_CORD}
                  r="2.8"
                  fill="none"
                  stroke="#dfbc6c"
                  strokeWidth="1.35"
                />
              </svg>

              {/* Contoured Turned-Brass + Dark Walnut Acorn Pull Knob */}
              <div
                className="lamp-knob"
                ref={knobRef}
                tabIndex={0}
                role="button"
                aria-label={t.login.pullCordAria}
                onPointerDown={handleKnobPointerDown}
                onPointerMove={handleKnobPointerMove}
                onPointerUp={handleKnobRelease}
                onPointerCancel={handleKnobRelease}
                onKeyDown={handleKnobKeyDown}
              >
                <svg viewBox="0 0 22 36" width="20" height="33" aria-hidden="true">
                  <defs>
                    <linearGradient id="lamp-knob-brass" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#5a4014" />
                      <stop offset="28%" stopColor="#f5da90" />
                      <stop offset="58%" stopColor="#bc8e34" />
                      <stop offset="100%" stopColor="#3c2a0b" />
                    </linearGradient>
                    <linearGradient id="lamp-knob-wood" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#26160c" />
                      <stop offset="32%" stopColor="#734525" />
                      <stop offset="68%" stopColor="#4c2c16" />
                      <stop offset="100%" stopColor="#1b0f07" />
                    </linearGradient>
                  </defs>
                  {/* Top ferrule eyelet */}
                  <circle cx="11" cy="3" r="2.2" fill="url(#lamp-knob-brass)" />
                  {/* Stepped brass collar */}
                  <path d="M6.5 6.5 C6.5 4.8, 15.5 4.8, 15.5 6.5 L16.8 11 H5.2 Z" fill="url(#lamp-knob-brass)" />
                  <rect x="4.5" y="10.8" width="13" height="2.4" rx="1.2" fill="url(#lamp-knob-brass)" />
                  {/* Turned warm walnut acorn belly */}
                  <path
                    d="M5 13 C3.8 19.5, 4.5 26, 8.6 30.2 C9.8 31.4, 12.2 31.4, 13.4 30.2 C17.5 26, 18.2 19.5, 17 13 Z"
                    fill="url(#lamp-knob-wood)"
                  />
                  {/* Bottom brass tip bead */}
                  <circle cx="11" cy="31.8" r="2.2" fill="url(#lamp-knob-brass)" />
                  {/* Soft specular highlight */}
                  <path
                    d="M7.6 15.2 C7.1 20, 7.5 24, 9.2 27"
                    stroke="rgba(255, 232, 188, 0.28)"
                    strokeWidth="1.15"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="lamp-hint">
            {isOn ? t.login.pullHintOn : t.login.pullHintOff}
          </div>

          {/* Login Card */}
          <div className={`lamp-card${loginOk ? ' lamp-ok' : ''}`} ref={cardRef}>
            <div className="lamp-form-view">
              <div className="lamp-brand">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ffcf72"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M1 6h13v10H1zM14 9h5l3 3v4h-8z" />
                  <circle cx="6" cy="18" r="2" />
                  <circle cx="18" cy="18" r="2" />
                </svg>
                <b>THAI VIET CORPORATION</b>
              </div>
              <div className="lamp-sub">{t.login.subtitle}</div>

              <form onSubmit={handleSubmit} autoComplete="off">
                <div className="lamp-field">
                  <label htmlFor="lamp-username">{t.login.adminAccountLabel}</label>
                  <div className="lamp-inp">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <input
                      ref={userInputRef}
                      id="lamp-username"
                      type="text"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder={t.login.adminPlaceholder}
                      autoComplete="off"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                <div className="lamp-field">
                  <label htmlFor="lamp-password">{t.login.passwordLabel}</label>
                  <div className="lamp-inp">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    <input
                      ref={passInputRef}
                      id="lamp-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="••••••"
                      disabled={isSubmitting}
                    />
                    <button
                      type="button"
                      className="lamp-eye"
                      title={t.login.togglePasswordTitle}
                      onClick={() => setShowPassword((prev) => !prev)}
                      disabled={isSubmitting}
                    >
                      👁
                    </button>
                  </div>
                </div>

                <button className="lamp-btn" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? t.login.signingIn : t.login.signIn}
                </button>
                <div className="lamp-msg">{errorMsg}</div>
              </form>
            </div>

            <div className="lamp-done">
              <svg viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" />
                <path d="M20 33l8 8 16-17" />
              </svg>
              <h2>{t.login.successTitle}</h2>
              <p>{t.login.successSub}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Circular light-bloom overlay expanding from exact bulb position */}
      <div
        className={`lamp-bloom-veil${
          bloomPhase === 'expand'
            ? ' lamp-bloom-expand'
            : bloomPhase === 'fade'
            ? ' lamp-bloom-fade'
            : ''
        }`}
        style={
          {
            '--lamp-bx': `${bloomCoords.x}px`,
            '--lamp-by': `${bloomCoords.y}px`,
            '--lamp-br': `${bloomCoords.r}px`,
          } as React.CSSProperties
        }
        aria-hidden="true"
      />
    </>
  );
};
