import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

interface PageTransitionProps {
  children: React.ReactNode;
}

const PageTransition = ({ children }: PageTransitionProps) => {
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // location이 변경될 때마다 애니메이션 재시작
    setIsVisible(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true);
      });
    });
  }, [location.pathname]);

  return (
    <div
      className={`page-transition-wrapper ${isVisible ? "page-visible" : ""}`}
    >
      {children}
    </div>
  );
};

export default PageTransition;
