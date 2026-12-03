import React from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { motionTokens, pageTransitionVariants } from './motionTokens';

export function ClinicMotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function ScrollProgressBar() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] origin-left rtl:origin-right bg-[#C81E1E]"
      style={{ scaleX }}
    />
  );
}

export function PageTransition({
  routeKey,
  variant = 'public',
  className = '',
  children,
}: {
  routeKey: string;
  variant?: 'public' | 'admin';
  className?: string;
  children: React.ReactNode;
}) {
  const prefersReduced = useReducedMotion();
  const variants = pageTransitionVariants[variant];
  const duration = variant === 'admin' ? 0.26 : motionTokens.duration.page;

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      key={routeKey}
      initial={variants.initial}
      animate={variants.enter}
      transition={{ duration, ease: motionTokens.easeLuxury }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Reveal({
  delay = 0,
  y = 20,
  className = '',
  children,
}: {
  delay?: number;
  y?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: motionTokens.duration.reveal,
        delay,
        ease: motionTokens.easeLuxury,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function RevealGroup({
  className = '',
  stagger = motionTokens.stagger.normal,
  children,
}: {
  className?: string;
  stagger?: number;
  children: React.ReactNode;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({
  className = '',
  y = 16,
  children,
}: {
  className?: string;
  y?: number;
  children: React.ReactNode;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.5,
            ease: motionTokens.easeLuxury,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AccordionPanel({
  open,
  children,
}: {
  open: boolean;
  children: React.ReactNode;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return open ? <div>{children}</div> : null;
  }

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.26, ease: motionTokens.easeLuxury }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
