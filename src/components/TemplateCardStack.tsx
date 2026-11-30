"use client";

/**
 * @author: @dorianbaffier
 * @description: Throw Deck Card Stack — Adapted for Artistic Portfolio Template Selection
 * @version: 2.3.0
 * @license: MIT
 * @website: https://kokonutui.com
 * @github: https://github.com/kokonut-labs/kokonutui
 */

import {
  ChevronLeft,
  ChevronRight,
  X,
  Eye,
  Check,
  Monitor,
  Tablet,
  Smartphone,
  Layers,
  Palette,
} from "lucide-react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "motion/react";
import React, {
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { TemplateType, PortfolioData } from "../types/portfolio";
import { TemplateArtPreview } from "./TemplateArtPreviews";
import { TemplateRenderer } from "../templates/TemplateRenderer";
import { SAMPLE_RESUMES } from "../data/sampleResumes";
import { CornerAccents } from "./ui/corner-accents";

export interface PortfolioTemplateCard {
  id: TemplateType;
  title: string;
  badge: string;
  description: string;
  designStyle: string;
  supportedSections: string[];
  responsiveInfo: string;
  idealFor: string;
  accent: string;
}

export interface TemplateCardStackProps {
  templates: PortfolioTemplateCard[];
  selectedTemplateId: TemplateType;
  portfolioData?: PortfolioData;
  onSelectTemplate: (templateId: TemplateType) => void;
  onUseTemplate: (templateId: TemplateType) => void;
  className?: string;
}

// ---------------------------------------------------------------------------
// Physics (Kokonut UI Throw Deck — Enhanced Multi-Card Layer Visibility)
// ---------------------------------------------------------------------------

const TILTS = [0, -3.2, 2.8, -2.0, 1.4];
const SLOT_X = [0, 5, -5, 3.5, -2.0];
const SLOT_Y = 15;
const SLOT_SCALE = 0.032;
const MAX_SLOT = TILTS.length - 1;

const MAX_DRAG_ROTATION = 18;
const THROW_VELOCITY = 0.5;
const THROW_DISTANCE = 0.35;
const TAP_SLOP = 5;
const VELOCITY_WINDOW = 90;

const HOME = { k: 420, c: 30 };
const FLIGHT = { k: 150, c: 15 };
const RETURN = { k: 240, c: 26 };

const TOP_Z = 1000;

type Phase = "rest" | "drag" | "out" | "return";

interface Pose {
  x: number;
  y: number;
  r: number;
  s: number;
}

interface Body extends Pose {
  vx: number;
  vy: number;
  vr: number;
  vs: number;
  phase: Phase;
  out: Pose;
  dx: number;
  dy: number;
  z: number | null;
  apexZ: number | null;
}

interface Drag {
  pointerId: number;
  index: number;
  startX: number;
  startY: number;
  baseX: number;
  baseY: number;
  width: number;
  lever: number;
  moved: boolean;
  samples: { t: number; x: number; y: number }[];
}

function slotPose(depth: number): Pose {
  const d = Math.min(depth, MAX_SLOT);
  return {
    x: SLOT_X[d] ?? 0,
    y: d * SLOT_Y,
    r: TILTS[d] ?? 0,
    s: 1 - d * SLOT_SCALE,
  };
}

function lerpPose(a: Pose, b: Pose, t: number): Pose {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    r: a.r + (b.r - a.r) * t,
    s: a.s + (b.s - a.s) * t,
  };
}

function poseTransform({ x, y, r, s }: Pose) {
  return `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${r.toFixed(3)}deg) scale(${s.toFixed(4)})`;
}

function makeBody(depth: number): Body {
  const pose = slotPose(depth);
  return {
    ...pose,
    vx: 0,
    vy: 0,
    vr: 0,
    vs: 0,
    phase: "rest",
    out: pose,
    dx: 1,
    dy: 0,
    z: null,
    apexZ: null,
  };
}

function springAxis(
  value: number,
  velocity: number,
  target: number,
  spring: { k: number; c: number },
  dt: number
) {
  const accel = -spring.k * (value - target) - spring.c * velocity;
  const v = velocity + accel * dt;
  return [value + v * dt, v] as const;
}

function stepBody(body: Body, target: Pose, dt: number) {
  let spring = HOME;
  if (body.phase === "out") {
    spring = FLIGHT;
  } else if (body.phase === "return") {
    spring = RETURN;
  }
  const steps = Math.max(1, Math.ceil(dt * 240));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    [body.x, body.vx] = springAxis(body.x, body.vx, target.x, spring, h);
    [body.y, body.vy] = springAxis(body.y, body.vy, target.y, spring, h);
    [body.r, body.vr] = springAxis(body.r, body.vr, target.r, spring, h);
    [body.s, body.vs] = springAxis(body.s, body.vs, target.s, spring, h);
  }
}

function isSettled(body: Body, target: Pose) {
  return (
    Math.abs(body.x - target.x) < 0.1 &&
    Math.abs(body.y - target.y) < 0.1 &&
    Math.abs(body.r - target.r) < 0.02 &&
    Math.abs(body.s - target.s) < 0.0005 &&
    Math.abs(body.vx) + Math.abs(body.vy) < 2 &&
    Math.abs(body.vr) < 1 &&
    Math.abs(body.vs) < 0.01
  );
}

function clearance(w: number, h: number, ux: number, uy: number) {
  const along = Math.min(
    ux === 0 ? Number.POSITIVE_INFINITY : w / Math.abs(ux),
    uy === 0 ? Number.POSITIVE_INFINITY : h / Math.abs(uy)
  );
  return along + 28;
}

function releaseVelocity(samples: Drag["samples"]) {
  const last = samples.at(-1);
  const first = samples.find(
    (sample) => last && last.t - sample.t <= VELOCITY_WINDOW
  );
  if (!(first && last) || last.t - first.t < 8) {
    return { vx: 0, vy: 0 };
  }
  const dt = last.t - first.t;
  return { vx: (last.x - first.x) / dt, vy: (last.y - first.y) / dt };
}

function cardState(phase: Phase) {
  if (phase === "drag") return "drag";
  return phase === "rest" ? "rest" : "fly";
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const LAYOUT_SPRING = { type: "spring", duration: 0.45, bounce: 0 } as const;
const NAV_BUTTON =
  "flex size-9 sm:size-10 shrink-0 items-center justify-center rounded-full border border-[#292929] bg-[#141414] text-[#A1A1AA] transition-all duration-150 hover:bg-[#1A1A1A] hover:text-[#FAFAFA] hover:border-[#525252] hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#525252]";

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function TemplateCardStack({
  templates,
  selectedTemplateId,
  portfolioData,
  onSelectTemplate,
  onUseTemplate,
  className,
}: TemplateCardStackProps) {
  const count = templates.length;

  // Initialize order so the currently selected template is at index 0 (top)
  const [order, setOrder] = useState<number[]>(() => {
    const selectedIdx = templates.findIndex((t) => t.id === selectedTemplateId);
    if (selectedIdx > 0) {
      return [
        selectedIdx,
        ...Array.from({ length: count }, (_, i) => i).filter((i) => i !== selectedIdx),
      ];
    }
    return Array.from({ length: count }, (_, i) => i);
  });

  const [openId, setOpenId] = useState<TemplateType | null>(null);
  const [livePreviewCard, setLivePreviewCard] = useState<PortfolioTemplateCard | null>(null);
  const reduceMotion = useReducedMotion();

  const orderRef = useRef(order);
  // Initialize bodies to match the exact initial slot depth of each card
  const bodies = useRef<Body[]>(
    templates.map((_, index) => {
      const depth = order.indexOf(index);
      return makeBody(depth >= 0 ? depth : index);
    })
  );
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);
  const drag = useRef<Drag | null>(null);
  const progress = useRef(0);
  const raf = useRef(0);
  const last = useRef(0);
  const reduced = useRef(false);
  const suppressClick = useRef(false);
  const focusTop = useRef(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  reduced.current = reduceMotion === true;

  const write = useCallback((index: number, depth: number) => {
    const node = nodes.current[index];
    const body = bodies.current[index];
    if (!(node && body)) return;
    node.style.transform = poseTransform(body);
    node.style.zIndex = String(body.z ?? orderRef.current.length - depth);
    const state = cardState(body.phase);
    if (node.dataset.state !== state) {
      node.dataset.state = state;
    }
  }, []);

  const targetFor = useCallback((body: Body, depth: number): Pose => {
    if (body.phase === "out") {
      return body.out;
    }
    const pose = slotPose(depth);
    if (depth > 0 && progress.current > 0) {
      return lerpPose(pose, slotPose(depth - 1), progress.current * 0.6);
    }
    return pose;
  }, []);

  const advance = useCallback(
    (index: number, depth: number, dt: number) => {
      const body = bodies.current[index];
      if (!body) return false;
      if (body.phase === "drag") {
        write(index, depth);
        return true;
      }
      if (reduced.current && body.phase === "out") {
        body.phase = "rest";
        body.z = null;
      }
      const target = targetFor(body, depth);
      if (reduced.current) {
        Object.assign(body, target, { vx: 0, vy: 0, vr: 0, vs: 0 });
      } else {
        stepBody(body, target, dt);
      }
      if (body.phase === "out" && body.vx * body.dx + body.vy * body.dy <= 0) {
        body.phase = "return";
        body.z = body.apexZ;
      }
      const settled = isSettled(body, target);
      if (settled && body.phase !== "out") {
        body.phase = "rest";
        body.z = null;
      }
      write(index, depth);
      return !settled;
    },
    [targetFor, write]
  );

  const tick = useCallback(
    (now: number) => {
      const dt = Math.min((now - last.current) / 1000, 1 / 30);
      last.current = now;
      let active = false;
      orderRef.current.forEach((index, depth) => {
        if (advance(index, depth, dt)) {
          active = true;
        }
      });
      raf.current = active ? requestAnimationFrame(tick) : 0;
    },
    [advance]
  );

  const kick = useCallback(() => {
    if (raf.current) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const commitOrder = useCallback(
    (next: number[]) => {
      orderRef.current = next;
      setOrder(next);
      const topTemplate = templates[next[0] ?? 0];
      if (topTemplate) {
        onSelectTemplate(topTemplate.id);
      }
      kick();
    },
    [templates, onSelectTemplate, kick]
  );

  // Synchronize deck order when selectedTemplateId changes from external controls
  useEffect(() => {
    const selectedIdx = templates.findIndex((t) => t.id === selectedTemplateId);
    if (selectedIdx >= 0 && orderRef.current[0] !== selectedIdx) {
      const next = [
        selectedIdx,
        ...Array.from({ length: count }, (_, i) => i).filter((i) => i !== selectedIdx),
      ];
      orderRef.current = next;
      setOrder(next);
      next.forEach((idx, depth) => {
        const body = bodies.current[idx];
        if (body) {
          const pose = slotPose(depth);
          Object.assign(body, pose, { vx: 0, vy: 0, vr: 0, vs: 0, phase: "rest", z: null });
        }
      });
      kick();
    }
  }, [selectedTemplateId, templates, count, kick]);

  const throwTop = useCallback(
    (vx: number, vy: number, fx: number, fy: number) => {
      const current = orderRef.current;
      const index = current[0];
      if (index === undefined || current.length < 2) return;
      const body = bodies.current[index];
      const node = nodes.current[index];
      if (!body) return;
      const speed = Math.hypot(vx, vy);
      const rawX = speed > 0.05 ? vx : fx;
      const rawY = speed > 0.05 ? vy : fy;
      const norm = Math.hypot(rawX, rawY) || 1;
      const ux = rawX / norm;
      const uy = rawY / norm;
      const w = node?.offsetWidth ?? 280;
      const h = node?.offsetHeight ?? 350;
      const distance = clearance(w, h, ux, uy) + Math.min(speed * 50, 90);
      const launch = Math.max(speed, 0.9) * 1000;
      body.phase = "out";
      body.dx = ux;
      body.dy = uy;
      body.out = {
        x: ux * distance,
        y: uy * distance,
        r: Math.max(-40, Math.min(40, body.r + ux * 26)),
        s: 1,
      };
      body.vx = ux * launch;
      body.vy = uy * launch;
      body.vr += ux * launch * 0.05;
      body.z = TOP_Z;
      body.apexZ = null;
      commitOrder([...current.slice(1), index]);
    },
    [commitOrder]
  );

  const bringBack = useCallback(() => {
    const current = orderRef.current;
    const index = current.at(-1);
    if (index === undefined || current.length < 2) return;
    const body = bodies.current[index];
    const node = nodes.current[index];
    if (!body) return;
    const ux = -0.97;
    const uy = -0.24;
    const w = node?.offsetWidth ?? 280;
    const h = node?.offsetHeight ?? 350;
    const distance = clearance(w, h, ux, uy) + 24;
    body.phase = "out";
    body.dx = ux;
    body.dy = uy;
    body.out = { x: ux * distance, y: uy * distance, r: -16, s: 1 };
    body.vx = ux * 1100;
    body.vy = uy * 1100;
    body.z = 0;
    body.apexZ = TOP_Z - 1;
    commitOrder([index, ...current.slice(0, -1)]);
  }, [commitOrder]);

  const cycle = useCallback(
    (direction: 1 | -1) => {
      if (direction === 1) {
        throwTop(1.3, -0.35, 1, 0);
      } else {
        bringBack();
      }
    },
    [throwTop, bringBack]
  );

  useEffect(() => {
    if (!focusTop.current || openId) return;
    focusTop.current = false;
    const topCard = order[0];
    if (topCard !== undefined) {
      nodes.current[topCard]?.focus({ preventScroll: true });
    }
  }, [order, openId]);

  const closeDetails = useCallback(() => {
    focusTop.current = true;
    setOpenId(null);
  }, []);

  useEffect(() => {
    if (!openId) return;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDetails();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId, closeDetails]);

  const handlePointerDown = (
    event: PointerEvent<HTMLButtonElement>,
    index: number
  ) => {
    suppressClick.current = false;
    if (drag.current || orderRef.current[0] !== index) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const body = bodies.current[index];
    if (!body) return;
    const node = event.currentTarget;
    const rect = node.getBoundingClientRect();
    node.setPointerCapture(event.pointerId);
    drag.current = {
      pointerId: event.pointerId,
      index,
      startX: event.clientX,
      startY: event.clientY,
      baseX: body.x,
      baseY: body.y,
      width: node.offsetWidth,
      lever: event.clientY - rect.top < rect.height / 2 ? 1 : -1,
      moved: false,
      samples: [{ t: event.timeStamp, x: event.clientX, y: event.clientY }],
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.moved) {
      if (Math.hypot(dx, dy) < TAP_SLOP) return;
      if (event.pointerType !== "mouse" && Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        return;
      }
    }
    const body = bodies.current[current.index];
    if (!body) return;
    current.moved = true;
    current.samples.push({
      t: event.timeStamp,
      x: event.clientX,
      y: event.clientY,
    });
    if (current.samples.length > 24) {
      current.samples.shift();
    }
    body.phase = "drag";
    body.x = current.baseX + dx;
    body.y = current.baseY + dy;
    body.s = 1;
    body.r =
      Math.max(-1, Math.min(1, body.x / current.width)) *
      MAX_DRAG_ROTATION *
      current.lever;
    body.vx = 0;
    body.vy = 0;
    body.vr = 0;
    body.vs = 0;
    progress.current = Math.min(
      Math.hypot(body.x, body.y) / (current.width * THROW_DISTANCE),
      1
    );
    kick();
  };

  const handlePointerUp = (
    event: PointerEvent<HTMLButtonElement>,
    cancelled = false
  ) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    progress.current = 0;
    const body = bodies.current[current.index];
    if (!(body && current.moved)) {
      kick();
      return;
    }
    if (cancelled) {
      body.phase = "rest";
      kick();
      return;
    }
    suppressClick.current = true;
    const { vx, vy } = releaseVelocity(current.samples);
    const speed = Math.hypot(vx, vy);
    const distance = Math.hypot(body.x, body.y);
    const heading = distance > 0 ? (vx * body.x + vy * body.y) / distance : 0;
    const fast = speed > THROW_VELOCITY && heading > -0.2;
    const far = distance > current.width * THROW_DISTANCE && heading > -0.3;
    if (fast || far) {
      throwTop(vx, vy, body.x / (distance || 1), body.y / (distance || 1));
      return;
    }
    body.phase = "rest";
    body.vx = vx * 1000;
    body.vy = vy * 1000;
    body.vr = ((vx * 1000) / current.width) * MAX_DRAG_ROTATION * current.lever;
    kick();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    suppressClick.current = false;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      focusTop.current = true;
      cycle(1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      focusTop.current = true;
      cycle(-1);
    }
  };

  const topIndex = order[0] ?? 0;
  const topCard = templates[topIndex];
  const open = openId ? templates.find((t) => t.id === openId) : undefined;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "relative mx-auto flex w-full flex-col items-center justify-center select-none overflow-visible",
          className
        )}
      >
        {/* Card Deck Section — dynamically sized to leave clear vertical space for controls */}
        <section
          aria-label="Portfolio template card deck. Drag a card away or use the arrow keys to cycle."
          className="relative aspect-[3/4] h-[min(38dvh,19.5rem)] max-h-[320px] w-auto max-w-[min(calc(100vw-2.5rem),16.5rem)] select-none shrink-0 overflow-visible"
          inert={Boolean(open || livePreviewCard)}
        >
          {templates.map((card, index) => {
            const depth = order.indexOf(index);
            const isTop = depth === 0;
            const isBehind = depth > 0;
            const isOpen = openId === card.id;
            const isSelected = selectedTemplateId === card.id;
            const initialDepth = depth >= 0 ? depth : index;

            return (
              <button
                aria-label={`${card.title} template, ${card.badge}. Click or tap to open expanded preview`}
                className={cn(
                  "group/deck-card absolute inset-0 origin-bottom touch-pan-y select-none rounded-xl sm:rounded-2xl text-left outline-none will-change-transform overflow-visible",
                  "shadow-[0_4px_16px_rgba(0,0,0,0.45)] transition-shadow duration-200 ease-out",
                  "data-[state=drag]:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.8)] data-[state=fly]:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.8)]",
                  "focus-visible:ring-1 focus-visible:ring-[#525252] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]",
                  isTop && "cursor-grab data-[state=drag]:cursor-grabbing",
                  isOpen && "shadow-none"
                )}
                data-state="rest"
                inert={!isTop}
                key={card.id}
                onClick={() => {
                  if (suppressClick.current) {
                    suppressClick.current = false;
                    return;
                  }
                  if (orderRef.current[0] === index) {
                    setOpenId(card.id);
                  }
                }}
                onKeyDown={handleKeyDown}
                onLostPointerCapture={(event) => handlePointerUp(event, true)}
                onPointerCancel={(event) => handlePointerUp(event, true)}
                onPointerDown={(event) => handlePointerDown(event, index)}
                onPointerMove={handlePointerMove}
                onPointerUp={(event) => handlePointerUp(event)}
                ref={(node) => {
                  nodes.current[index] = node;
                }}
                style={{
                  transform: poseTransform(slotPose(initialDepth)),
                  zIndex: count - initialDepth,
                }}
                tabIndex={isTop ? 0 : -1}
                type="button"
              >
                {!isOpen && (
                  <motion.span
                    className={cn(
                      "flex h-full flex-col rounded-xl sm:rounded-2xl border p-2 sm:p-2.5 transition-all duration-300",
                      isBehind
                        ? "bg-[#18181b] border-[#3f3f46] hover:border-[#525252] shadow-md shadow-black/40"
                        : isSelected
                        ? "bg-[#141414] border-[#525252] shadow-2xl shadow-black/80 ring-1 ring-[#525252]"
                        : "bg-[#141414] border-[#3f3f46] hover:border-[#525252] shadow-xl shadow-black/60"
                    )}
                    layoutDependency={openId}
                    layoutId={`deck-${card.id}`}
                    transition={LAYOUT_SPRING}
                  >
                    {/* Active Selected Badge Pill */}
                    {isSelected && (
                      <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-20 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAFAFA] text-[#0A0A0A] text-[10px] font-mono font-bold shadow-md">
                        <Check className="w-3 h-3 stroke-[3]" />
                        <span>ACTIVE</span>
                      </div>
                    )}

                    {/* Accurate Template Preview Edge-to-Edge */}
                    <motion.span
                      className="relative block min-h-0 flex-1 overflow-hidden rounded-lg sm:rounded-xl shadow-inner bg-[#0A0A0A] border border-[#292929]"
                      layoutDependency={openId}
                      layoutId={`deck-art-${card.id}`}
                      transition={LAYOUT_SPRING}
                    >
                      <TemplateArtPreview templateId={card.id} isExpanded={false} />
                    </motion.span>

                    {/* Card Footer Info */}
                    <span className="flex items-center justify-between gap-2 px-1 pt-2 pb-0.5 shrink-0">
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5">
                          <span className="block truncate font-bold text-xs sm:text-sm text-[#FAFAFA]">
                            {card.title}
                          </span>
                          <span
                            className="w-2 h-2 rounded-full shrink-0 shadow-sm"
                            style={{ backgroundColor: card.accent }}
                          />
                        </span>
                        <span className="block truncate text-[10px] sm:text-xs text-[#A1A1AA]">
                          {card.badge}
                        </span>
                      </span>

                      <span className="shrink-0 px-2 py-0.5 rounded-md bg-[#1A1A1A] border border-[#292929] text-[10px] font-mono text-[#FAFAFA]">
                        {card.designStyle.split(' ')[0]}
                      </span>
                    </span>
                  </motion.span>
                )}
              </button>
            );
          })}
        </section>

        {/* Navigation Controls: Prev, Next, Counter — 24-32px clear gap below lowest resting card */}
        <div
          className="mt-[4.5rem] sm:mt-[4.75rem] flex w-full max-w-xs items-center justify-between gap-3 px-2 shrink-0 select-none z-30"
          inert={Boolean(open || livePreviewCard)}
        >
          <button
            aria-label="Previous template"
            className={NAV_BUTTON}
            onClick={() => cycle(-1)}
            type="button"
          >
            <ChevronLeft className="size-4 sm:size-5" />
          </button>

          <div className="flex flex-col items-center">
            <p
              aria-live="polite"
              className="text-center text-xs sm:text-sm font-mono font-medium text-[#71717A] tabular-nums"
            >
              <span className="text-[#FAFAFA] font-bold text-sm sm:text-base">
                {String(topIndex + 1).padStart(2, "0")}
              </span>
              <span className="text-[#3f3f46] mx-1 sm:mx-1.5">/</span>
              <span>{String(count).padStart(2, "0")}</span>
            </p>
            <span className="text-[10px] sm:text-[11px] text-[#FAFAFA] font-mono uppercase tracking-wider truncate max-w-[140px]">
              {topCard?.title}
            </span>
          </div>

          <button
            aria-label="Next template"
            className={NAV_BUTTON}
            onClick={() => cycle(1)}
            type="button"
          >
            <ChevronRight className="size-4 sm:size-5" />
          </button>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Animated Expanded Template Preview Modal (Shared Layout)           */}
        {/* ------------------------------------------------------------------ */}
        <AnimatePresence>
          {open && (
            <DeckDetailsModal
              card={open}
              closeRef={closeRef}
              isOpen={Boolean(open)}
              isSelected={selectedTemplateId === open.id}
              key="deck-details-modal"
              onClose={closeDetails}
              onLivePreview={() => {
                setLivePreviewCard(open);
              }}
              onUseTemplate={() => {
                onSelectTemplate(open.id);
                onUseTemplate(open.id);
                closeDetails();
              }}
              openId={openId}
            />
          )}
        </AnimatePresence>

        {/* ------------------------------------------------------------------ */}
        {/* Full Functional Live Interactive Preview Modal                     */}
        {/* ------------------------------------------------------------------ */}
        <AnimatePresence>
          {livePreviewCard && (
            <FunctionalLivePreviewModal
              card={livePreviewCard}
              key="functional-live-preview"
              onClose={() => setLivePreviewCard(null)}
              onSelectAndContinue={() => {
                onSelectTemplate(livePreviewCard.id);
                onUseTemplate(livePreviewCard.id);
                setLivePreviewCard(null);
                setOpenId(null);
              }}
              portfolioData={portfolioData}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

// ---------------------------------------------------------------------------
// Expanded Template Details Dialog (Shared-Layout Animation)
// ---------------------------------------------------------------------------

function DeckDetailsModal({
  card,
  openId,
  isOpen,
  isSelected,
  onClose,
  onLivePreview,
  onUseTemplate,
  closeRef,
}: {
  card: PortfolioTemplateCard;
  openId: string | null;
  isOpen: boolean;
  isSelected: boolean;
  onClose: () => void;
  onLivePreview: () => void;
  onUseTemplate: () => void;
  closeRef: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-[#0A0A0A]/85 backdrop-blur-md p-3 sm:p-5 overflow-y-auto"
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      transition={{ duration: 0.22, ease: EASE_OUT }}
    >
      <motion.div
        aria-label={`${card.title} template preview details`}
        aria-modal="true"
        className="relative flex max-h-[92vh] sm:max-h-[88vh] w-full max-w-lg sm:max-w-xl flex-col overflow-hidden rounded-xl sm:rounded-2xl border border-[#292929] bg-[#141414] text-[#FAFAFA] p-3 sm:p-4 shadow-2xl shadow-black/90"
        layoutDependency={openId}
        layoutId={`deck-${card.id}`}
        role="dialog"
        transition={LAYOUT_SPRING}
      >
        <CornerAccents />
        {/* Larger Template Preview Header */}
        <motion.div
          className="relative aspect-[16/10] sm:aspect-[16/9] w-full shrink-0 overflow-hidden rounded-lg sm:rounded-xl border border-[#292929] bg-[#0A0A0A] shadow-inner"
          layoutDependency={openId}
          layoutId={`deck-art-${card.id}`}
          transition={LAYOUT_SPRING}
        >
          <TemplateArtPreview templateId={card.id} isExpanded={true} />
        </motion.div>

        {/* Close Button */}
        <button
          aria-label="Close template details"
          className="absolute top-5 right-5 sm:top-6 sm:right-6 z-30 flex size-8 items-center justify-center rounded-full bg-[#1A1A1A] border border-[#292929] text-[#A1A1AA] backdrop-blur-md transition hover:bg-[#242424] hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#525252]"
          onClick={onClose}
          ref={closeRef}
          type="button"
        >
          <X className="size-4" />
        </button>

        {/* Template Information Body (scrolls internally only if needed on small screens) */}
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="min-h-0 flex-1 overflow-y-auto px-1 sm:px-2 pt-3 sm:pt-4 pb-1 space-y-3"
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          initial={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.25, delay: 0.08, ease: EASE_OUT }}
        >
          {/* Title & Badge */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg sm:text-2xl text-white tracking-tight">
                  {card.title}
                </h3>
                <span
                  className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full"
                  style={{ backgroundColor: card.accent }}
                />
              </div>
              <p className="text-xs text-[#A1A1AA] font-mono mt-0.5">
                {card.badge}
              </p>
            </div>

            <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-md text-xs font-mono bg-[#1A1A1A] border border-[#292929] text-[#FAFAFA]">
              {card.designStyle}
            </span>
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
            {card.description}
          </p>

          {/* Supported Sections & Responsive Design Grid */}
          <div className="space-y-2 pt-0.5">
            <div className="p-2.5 sm:p-3 rounded-lg bg-[#0A0A0A] border border-[#292929] space-y-1">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#A1A1AA] font-semibold flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#FAFAFA]" />
                Supported Portfolio Sections
              </span>
              <div className="flex flex-wrap gap-1 sm:gap-1.5">
                {card.supportedSections.map((sec) => (
                  <span
                    className="text-[10px] sm:text-[11px] px-2 py-0.5 rounded-md bg-[#1A1A1A] border border-[#292929] text-[#FAFAFA] font-mono"
                    key={sec}
                  >
                    {sec}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="p-2.5 rounded-lg bg-[#0A0A0A] border border-[#292929] space-y-0.5">
                <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-[#A1A1AA] font-semibold flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5 text-emerald-400" />
                  Responsive Design
                </span>
                <p className="text-[11px] sm:text-xs text-[#A1A1AA]">
                  {card.responsiveInfo}
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-[#0A0A0A] border border-[#292929] space-y-0.5">
                <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-[#A1A1AA] font-semibold flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-[#FAFAFA]" />
                  Best Suited For
                </span>
                <p className="text-[11px] sm:text-xs text-[#A1A1AA] line-clamp-2">
                  {card.idealFor}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons: Live Preview & Use This Template */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3">
            <button
              className="w-full sm:flex-1 h-10 sm:h-11 rounded-md bg-[#1A1A1A] hover:bg-[#242424] border border-[#292929] font-mono text-xs sm:text-sm text-[#FAFAFA] transition flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#525252]"
              onClick={onLivePreview}
              type="button"
            >
              <Eye className="w-4 h-4 text-neutral-300" />
              <span>LIVE PREVIEW</span>
            </button>

            <button
              className="w-full sm:flex-1 h-10 sm:h-11 rounded-md bg-[#FAFAFA] hover:bg-neutral-200 font-bold text-xs sm:text-sm text-[#0A0A0A] flex items-center justify-center gap-2 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:shadow-white/10 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414]"
              onClick={onUseTemplate}
              type="button"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Use This Template</span>
            </button>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Functional Full Live Preview Modal
// ---------------------------------------------------------------------------

function FunctionalLivePreviewModal({
  card,
  portfolioData,
  onClose,
  onSelectAndContinue,
}: {
  card: PortfolioTemplateCard;
  portfolioData?: PortfolioData;
  onClose: () => void;
  onSelectAndContinue: () => void;
}) {
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");

  const renderData: PortfolioData =
    portfolioData && portfolioData.name && portfolioData.name.trim() !== ""
      ? { ...portfolioData, selectedTemplate: card.id }
      : {
          slug: "preview-sample",
          name: SAMPLE_RESUMES.softwareEngineer.name || "Mohamed Rafeek",
          profession:
            SAMPLE_RESUMES.softwareEngineer.profession ||
            "Senior Full Stack & AI Engineer",
          summary: SAMPLE_RESUMES.softwareEngineer.summary || "",
          email: SAMPLE_RESUMES.softwareEngineer.email || "rafeek.dev@example.com",
          phone: SAMPLE_RESUMES.softwareEngineer.phone || "+1 (555) 349-2810",
          location: SAMPLE_RESUMES.softwareEngineer.location || "San Francisco, CA",
          profileImage: SAMPLE_RESUMES.softwareEngineer.profileImage || "",
          skills: SAMPLE_RESUMES.softwareEngineer.skills || [],
          technicalSkills: SAMPLE_RESUMES.softwareEngineer.skills || [],
          softSkills: [],
          experience: SAMPLE_RESUMES.softwareEngineer.experience || [],
          education: SAMPLE_RESUMES.softwareEngineer.education || [],
          projects: SAMPLE_RESUMES.softwareEngineer.projects || [],
          certifications: SAMPLE_RESUMES.softwareEngineer.certifications || [],
          achievements: SAMPLE_RESUMES.softwareEngineer.achievements || [],
          socialLinks: SAMPLE_RESUMES.softwareEngineer.socialLinks || {},
          selectedTemplate: card.id,
          publishedAt: new Date().toISOString(),
        };

  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[2500] flex flex-col bg-[#0A0A0A]/95 backdrop-blur-xl"
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
    >
      {/* Live Preview Header Bar */}
      <header className="border-b border-[#292929] bg-[#0A0A0A]/90 backdrop-blur-md px-4 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-4 z-20 shrink-0">
        <div className="flex items-center gap-3">
          <button
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono text-[#A1A1AA] hover:text-[#FAFAFA] bg-[#141414] hover:bg-[#1A1A1A] border border-[#292929] transition"
            onClick={onClose}
            type="button"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>BACK TO DECK</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 border-l border-[#292929] pl-3">
            <span className="text-xs text-[#71717A] font-mono">TEMPLATE:</span>
            <span className="text-xs font-bold text-[#FAFAFA] flex items-center gap-1.5">
              {card.title}
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: card.accent }}
              />
            </span>
          </div>
        </div>

        {/* Viewport Device Controls */}
        <div className="flex items-center bg-[#141414] p-1 rounded-md border border-[#292929]">
          <button
            className={cn(
              "p-1.5 rounded text-xs transition",
              device === "desktop"
                ? "bg-[#FAFAFA] text-[#0A0A0A] shadow-sm"
                : "text-[#71717A] hover:text-white"
            )}
            onClick={() => setDevice("desktop")}
            title="Desktop View"
            type="button"
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            className={cn(
              "p-1.5 rounded text-xs transition",
              device === "tablet"
                ? "bg-[#FAFAFA] text-[#0A0A0A] shadow-sm"
                : "text-[#71717A] hover:text-white"
            )}
            onClick={() => setDevice("tablet")}
            title="Tablet View"
            type="button"
          >
            <Tablet className="w-4 h-4" />
          </button>
          <button
            className={cn(
              "p-1.5 rounded text-xs transition",
              device === "mobile"
                ? "bg-[#FAFAFA] text-[#0A0A0A] shadow-sm"
                : "text-[#71717A] hover:text-white"
            )}
            onClick={() => setDevice("mobile")}
            title="Mobile View"
            type="button"
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>

        {/* Action: Use This Template */}
        <div className="flex items-center gap-2">
          <button
            className="px-4 py-2 rounded-md bg-[#FAFAFA] hover:bg-neutral-200 font-bold text-xs sm:text-sm text-[#0A0A0A] flex items-center gap-1.5 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:shadow-white/10 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]"
            onClick={onSelectAndContinue}
            type="button"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Use This Template</span>
          </button>
        </div>
      </header>

      {/* Live Render Area */}
      <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-start justify-center bg-[#0A0A0A]">
        <div
          className={cn(
            "transition-all duration-300 w-full overflow-hidden shadow-2xl bg-[#0A0A0A]",
            device === "desktop" &&
              "max-w-7xl rounded-xl border border-[#292929]",
            device === "tablet" &&
              "max-w-[768px] rounded-2xl border-4 border-[#292929] my-4",
            device === "mobile" &&
              "max-w-[390px] rounded-3xl border-8 border-[#292929] my-4"
          )}
        >
          <TemplateRenderer data={renderData} templateOverride={card.id} />
        </div>
      </div>
    </motion.div>
  );
}
