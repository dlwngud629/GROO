import { motion } from "framer-motion";
import { useAuthStore } from "../../../../entities/user/model/store";

// Rich and immersive star field
const STARS = Array.from({ length: 60 }).map((_, i) => ({
  top: `${Math.random() * 100}%`,
  left: `${Math.random() * 100}%`,
  size: Math.random() * 1.8 + 0.5,
  delay: Math.random() * 5,
  duration: Math.random() * 4 + 2,
}));

export const NightBackground = () => {
  const isNightMode = useAuthStore((state) => state.isNightMode);

  if (!isNightMode) return null;

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Deep Night Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A] via-[#1E293B] to-[#0F172A]" />
      
      {/* Twinkling Stars */}
      {STARS.map((star, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-white/80"
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
            boxShadow: `0 0 ${star.size * 2}px rgba(255, 255, 255, 0.8)`,
          }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: star.duration, repeat: Infinity, delay: star.delay }}
        />
      ))}

      {/* Multiple Elegant Shooting Stars */}
      {[
        { top: '10%', left: '-15%', delay: 3, duration: 4.5 },
        { top: '30%', left: '-20%', delay: 10, duration: 5.5 },
        { top: '5%', left: '20%', delay: 18, duration: 5.0 },
      ].map((s, i) => (
        <motion.div
          key={`shooting-${i}`}
          className="absolute pointer-events-none z-[2]"
          style={{ top: s.top, left: s.left, rotate: '35deg' }}
          animate={{
            x: ['0vw', '140vw'],
            y: ['0vh', '80vh'],
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: s.duration,
            repeat: Infinity,
            repeatDelay: 15 + Math.random() * 10,
            delay: s.delay,
            ease: "linear",
          }}
        >
          <div className="relative flex items-center">
            <div className="w-[120px] h-[1.2px] bg-gradient-to-l from-white/40 to-transparent -ml-[1px]" />
          </div>
        </motion.div>
      ))}
    </div>
  );
};
