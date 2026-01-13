import { useEffect, useState, useRef } from "react";
import { motion, useSpring, useMotionValue } from "framer-motion";

export default function CustomCursor() {
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const trailRef = useRef<{ x: number; y: number }[]>([]);

  const springConfig = { damping: 25, stiffness: 700 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) return;

    const handleMouseMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setIsVisible(true);

      trailRef.current.push({ x: e.clientX, y: e.clientY });
      if (trailRef.current.length > 8) {
        trailRef.current.shift();
      }
    };

    const handleMouseEnter = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "BUTTON" ||
        target.tagName === "A" ||
        target.closest("button") ||
        target.closest("a") ||
        target.dataset.cursor === "pointer"
      ) {
        setIsHovering(true);
      }
    };

    const handleMouseLeave = () => {
      setIsHovering(false);
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);
    const handleMouseOut = () => setIsVisible(false);

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("mouseout", handleMouseOut);
    document.body.addEventListener("mouseover", handleMouseEnter);
    document.body.addEventListener("mouseout", handleMouseLeave);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mouseout", handleMouseOut);
      document.body.removeEventListener("mouseover", handleMouseEnter);
      document.body.removeEventListener("mouseout", handleMouseLeave);
    };
  }, [cursorX, cursorY]);

  const isTouchDevice = typeof window !== "undefined" && 
    ("ontouchstart" in window || navigator.maxTouchPoints > 0);

  if (isTouchDevice) return null;

  return (
    <>
      <style>{`
        * {
          cursor: none !important;
        }
        a, button, [role="button"], input, textarea, select, [data-cursor="pointer"] {
          cursor: none !important;
        }
      `}</style>
      
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999] mix-blend-difference"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
        }}
      >
        <motion.div
          className="relative -translate-x-1/2 -translate-y-1/2"
          animate={{
            scale: isClicking ? 0.8 : isHovering ? 1.5 : 1,
            opacity: isVisible ? 1 : 0,
          }}
          transition={{ duration: 0.15 }}
        >
          <div
            className={`w-5 h-5 rounded-full bg-white transition-all duration-200 ${
              isHovering ? "bg-primary" : ""
            }`}
          />
          <motion.div
            className="absolute inset-0 w-5 h-5 rounded-full border-2 border-white"
            animate={{
              scale: isHovering ? 2 : 1.5,
              opacity: isHovering ? 0.5 : 0.3,
            }}
            transition={{ duration: 0.2 }}
          />
        </motion.div>
      </motion.div>

      {trailRef.current.map((point, i) => (
        <motion.div
          key={i}
          className="fixed top-0 left-0 pointer-events-none z-[9998]"
          initial={{ opacity: 0.3, scale: 0.5 }}
          animate={{
            opacity: 0,
            scale: 0,
            x: point.x - 4,
            y: point.y - 4,
          }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-2 h-2 rounded-full bg-primary/30" />
        </motion.div>
      ))}
    </>
  );
}
