import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export function EditorialReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        node.dataset.visible = "true";
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    node.dataset.visible = "false";
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={"v8-reveal " + className}>{children}</div>;
}
export function PhotoReveal({ children }: { children: ReactNode }) {
  return <EditorialReveal className="v8-photo-reveal">{children}</EditorialReveal>;
}
export function HeadlineReveal({ lines, label }: { lines: readonly string[]; label: string }) {
  return <h1 className="v8-headline" aria-label={label}>{lines.map((line, index) =>
    <span key={line} style={{ "--motion-index": index } as CSSProperties}>{line}</span>)}</h1>;
}
export function SilverCard({ href, index, children }: { href: string; index: number; children: ReactNode }) {
  return <a className="v8-silver-card" href={href} style={{ "--motion-index": index } as CSSProperties}>{children}</a>;
}


export function FloatingStatement({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const node = ref.current;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (!node || preference.matches) return;
    let frame = 0;
    let active = false;
    function paint() {
      frame = 0;
      if (!node || preference.matches) return;
      const bounds = node.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (innerHeight - bounds.top) / (innerHeight + bounds.height)));
      node.style.setProperty("--statement-scale", String(0.96 + progress * 0.08));
      node.style.setProperty("--statement-opacity", String(Math.min(1, 0.4 + Math.sin(progress * Math.PI) * 0.6)));
    }
    function update() { if (active && !frame) frame = requestAnimationFrame(paint); }
    const observer = new IntersectionObserver(([entry]) => { active = entry.isIntersecting; update(); });
    observer.observe(node);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  return <p ref={ref} className="v8-floating-statement">{text}</p>;
}
