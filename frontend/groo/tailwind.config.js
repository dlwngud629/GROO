/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // src 내의 모든 컴포넌트 파일을 감시합니다
  ],
  theme: {
    extend: {
      colors: {
        // 프로젝트에서 자주 쓸 색상을 미리 정의합니다
        "groo-brown-1": "#4A443F",
        "groo-brown-2": "#5D564E",
      },
    },
  },
  plugins: [],
};
