"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type Intensity = "subtle" | "medium" | "strong";

type BeamsBackgroundProps = {
  className?: string;
  children?: ReactNode;
  intensity?: Intensity;
};

type Beam = {
  x: number;
  y: number;
  width: number;
  length: number;
  angle: number;
  speed: number;
  opacity: number;
  hue: number;
  pulse: number;
  pulseSpeed: number;
};

function createBeam(width: number, height: number, index: number): Beam {
  return {
    x: Math.random() * width * 1.5 - width * 0.25,
    y: Math.random() * height * 1.5 - height * 0.25,
    width: 38 + Math.random() * 72,
    length: height * 2.3,
    angle: -38 + Math.random() * 12,
    speed: 0.45 + Math.random() * 0.85,
    opacity: 0.09 + Math.random() * 0.12,
    // Terracota, coral e dourado discreto, alinhados à paleta do Margify.
    hue: 10 + ((index * 11) % 26),
    pulse: Math.random() * Math.PI * 2,
    pulseSpeed: 0.012 + Math.random() * 0.02,
  };
}

export function BeamsBackground({ className, children, intensity = "medium" }: BeamsBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const beamsRef = useRef<Beam[]>([]);
  const frameRef = useRef<number>(0);
  const sizeRef = useRef({ width: 0, height: 0 });
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const opacityMap: Record<Intensity, number> = { subtle: 0.55, medium: 0.8, strong: 1 };

    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { width, height };
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      beamsRef.current = Array.from({ length: 24 }, (_, index) => createBeam(width, height, index));
    };

    const resetBeam = (beam: Beam, index: number) => {
      const { width, height } = sizeRef.current;
      const column = index % 3;
      const columnWidth = width / 3;
      beam.x = column * columnWidth + columnWidth / 2 + (Math.random() - 0.5) * columnWidth * 0.65;
      beam.y = height + 120;
      beam.width = 72 + Math.random() * 90;
      beam.length = height * 2.3;
      beam.speed = 0.4 + Math.random() * 0.5;
      beam.opacity = 0.12 + Math.random() * 0.08;
      beam.hue = 10 + ((index * 11) % 26);
    };

    const draw = () => {
      const { width, height } = sizeRef.current;
      context.clearRect(0, 0, width, height);
      context.filter = "blur(34px)";

      beamsRef.current.forEach((beam, index) => {
        beam.y -= prefersReducedMotion ? 0 : beam.speed;
        beam.pulse += prefersReducedMotion ? 0 : beam.pulseSpeed;
        if (beam.y + beam.length < -120) resetBeam(beam, index);

        const opacity = beam.opacity * (0.78 + Math.sin(beam.pulse) * 0.22) * opacityMap[intensity];
        const gradient = context.createLinearGradient(0, 0, 0, beam.length);
        gradient.addColorStop(0, `hsla(${beam.hue}, 78%, 64%, 0)`);
        gradient.addColorStop(0.18, `hsla(${beam.hue}, 78%, 64%, ${opacity * 0.45})`);
        gradient.addColorStop(0.45, `hsla(${beam.hue}, 78%, 64%, ${opacity})`);
        gradient.addColorStop(0.7, `hsla(${beam.hue}, 78%, 64%, ${opacity * 0.72})`);
        gradient.addColorStop(1, `hsla(${beam.hue}, 78%, 64%, 0)`);

        context.save();
        context.translate(beam.x, beam.y);
        context.rotate((beam.angle * Math.PI) / 180);
        context.fillStyle = gradient;
        context.fillRect(-beam.width / 2, 0, beam.width, beam.length);
        context.restore();
      });

      context.filter = "none";
      frameRef.current = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frameRef.current);
    };
  }, [intensity, prefersReducedMotion]);

  return (
    <div className={cn("relative min-h-screen w-full overflow-hidden bg-[#141413]", className)}>
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(217,119,87,0.1),transparent_32%),linear-gradient(135deg,rgba(20,20,19,0.3),rgba(20,20,19,0.82))]" />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black/10"
        animate={prefersReducedMotion ? undefined : { opacity: [0.02, 0.14, 0.02] }}
        transition={{ duration: 10, ease: "easeInOut", repeat: Number.POSITIVE_INFINITY }}
      />
      <div className="relative z-10 flex min-h-screen w-full items-center justify-center p-4">{children}</div>
    </div>
  );
}
