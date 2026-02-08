import React from 'react';
import { motion } from 'framer-motion';

const CloudShape = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    style={style}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M17.5,19c4.66,0,8.5-3.53,8.5-8.5c0-4.57-3.64-8.22-8.14-8.48c-0.12-3.9-3.3-7.02-7.36-7.02c-3.66,0-6.68,2.71-7.31,6.23 C1.1,1.72,0,3.67,0,6c0,4.97,4.03,9,9,9H17.5z" />
  </svg>
);

type RotatingEarthProps = {
  nightMode?: boolean;
};

type OrbitingPlanetProps = {
  radius: number;
  size: number;
  color: string;
  detailColor: string;
  duration: number;
  delay?: number;
};

export const RotatingEarth = ({ nightMode = false }: RotatingEarthProps) => {
  // 진짜 구름 모양의 요소들 (하늘에 둥둥 떠다니는 느낌)
  const clouds = [
    { width: 120, top: '15%', left: '-20%', duration: 45, delay: 0, opacity: 0.6 },
    { width: 180, top: '35%', left: '-25%', duration: 55, delay: 5, opacity: 0.4 },
    { width: 90, top: '60%', left: '-15%', duration: 35, delay: 2, opacity: 0.5 },
    { width: 150, top: '80%', left: '-30%', duration: 50, delay: 8, opacity: 0.3 },
    { width: 100, top: '10%', left: '-10%', duration: 40, delay: 15, opacity: 0.5 },
  ];
  return (
    <div
      className={`absolute inset-0 z-0 pointer-events-none overflow-hidden ${
        nightMode ? "bg-transparent" : "bg-[#F9F5F0]"
      }`}
    >
      {nightMode ? null : (
        <>
          {/* 부드럽게 흐르는 구름 애니메이션 */}
          {clouds.map((cloud, index) => (
            <motion.div
              key={`cloud-${index}`}
              className="absolute blur-xl text-white"
              style={{
                width: cloud.width,
                height: cloud.width * 0.6,
                top: cloud.top,
                left: cloud.left,
                opacity: cloud.opacity,
              }}
              animate={{
                x: ['0vw', '140vw'], // 화면 왼쪽 끝에서 오른쪽 끝까지 이동
              }}
              transition={{
                duration: cloud.duration,
                repeat: Infinity,
                delay: cloud.delay,
                ease: "linear",
              }}
            >
              <CloudShape className="w-full h-full" />
            </motion.div>
          ))}
        </>
      )}

      {/* 배경에 아주 은은한 그라데이션으로 깊이감 추가 */}
      <div
        className={`absolute inset-0 pointer-events-none ${
          nightMode
            ? "bg-transparent"
            : "bg-gradient-to-b from-white/20 to-transparent"
        }`}
      />
    </div>
  );
};

export const OrbitingPlanet = ({
  radius,
  size,
  color,
  detailColor,
  duration,
  delay = 0,
}: OrbitingPlanetProps) => {
  return (
    <motion.div
      className="absolute top-1/2 left-1/2 w-0 h-0"
      animate={{ rotate: 360 }}
      transition={{ duration, repeat: Infinity, ease: "linear", delay }}
    >
      <div
        className="absolute rounded-full"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transform: `translate(${radius}px, ${-size / 2}px)`,
          background: `radial-gradient(circle at 30% 30%, #FFFFFF 0%, ${color} 58%, ${detailColor} 100%)`,
          boxShadow: `0 0 ${Math.max(8, size * 0.45)}px ${color}66`,
        }}
      >
        <div
          className="absolute rounded-full opacity-45"
          style={{
            width: `${Math.max(4, size * 0.24)}px`,
            height: `${Math.max(4, size * 0.24)}px`,
            top: `${Math.max(2, size * 0.18)}px`,
            left: `${Math.max(2, size * 0.2)}px`,
            backgroundColor: detailColor,
          }}
        />
      </div>
    </motion.div>
  );
};
