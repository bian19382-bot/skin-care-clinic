export const motionTokens = {
  easeLuxury: [0.22, 1, 0.36, 1] as const,
  easeStandard: [0.4, 0, 0.2, 1] as const,
  duration: {
    micro: 0.16,
    fast: 0.22,
    normal: 0.32,
    reveal: 0.62,
    page: 0.42,
    image: 0.72,
  },
  stagger: {
    tight: 0.045,
    normal: 0.075,
    relaxed: 0.11,
  },
};

export const pageTransitionVariants = {
  public: {
    initial: { opacity: 0, y: 10 },
    enter: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -6 },
  },
  admin: {
    initial: { opacity: 0, y: 8 },
    enter: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -4 },
  },
};

export function clampSliderPercent(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.max(5, Math.min(95, Math.round(value)));
}
