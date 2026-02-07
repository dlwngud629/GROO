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

export const RotatingEarth = () => {
  // 진짜 구름 모양의 요소들 (하늘에 둥둥 떠다니는 느낌)
  const clouds = [
    { width: 120, top: '15%', left: '-20%', duration: 45, delay: 0, opacity: 0.6 },
    { width: 180, top: '35%', left: '-25%', duration: 55, delay: 5, opacity: 0.4 },
    { width: 90, top: '60%', left: '-15%', duration: 35, delay: 2, opacity: 0.5 },
    { width: 150, top: '80%', left: '-30%', duration: 50, delay: 8, opacity: 0.3 },
    { width: 100, top: '10%', left: '-10%', duration: 40, delay: 15, opacity: 0.5 },
  ];

  return (
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden bg-[#F9F5F0]">
      {/* 부드럽게 흐르는 구름 애니메이션 */}
      {clouds.map((cloud, index) => (
        <motion.div
          key={`cloud-${index}`}
          className="absolute text-white blur-xl"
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

      {/* 배경에 아주 은은한 그라데이션으로 깊이감 추가 */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
    </div>
  );
};
