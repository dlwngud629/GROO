import { Outlet, useLocation, useNavigate } from "react-router-dom";
import BottomNav from "../../widgets/BottomNav/ui/BottomNav";
import PageTransition from "./PageTransition";
import { useEffect, useState } from "react";
import { childApi } from "../../shared/api/child";
import { useAuthStore } from "../../entities/user/model/store";
import {
  clearChildOnboardingPending,
  isChildOnboardingPending,
} from "../../shared/lib/onboarding";
import { NightBackground } from "../../pages/main/ui/components/NightBackground";

const ParentLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const [childrenCount, setChildrenCount] = useState<number | null>(null);

  useEffect(() => {
    if (!hasHydrated || !accessToken) return;
    let cancelled = false;

    const fetchChildrenCount = async () => {
      try {
        const res = await childApi.getChildren();
        if (!cancelled && res.code === "SUCCESS") {
          setChildrenCount(res.data.length);
        }
      } catch {
        if (!cancelled) {
          setChildrenCount(null);
        }
      }
    };

    fetchChildrenCount();
    return () => {
      cancelled = true;
    };
  }, [accessToken, hasHydrated]);

  useEffect(() => {
    if (!hasHydrated || !accessToken) return;
    if (childrenCount !== null && childrenCount > 0) {
      clearChildOnboardingPending();
      return;
    }
    if (
      childrenCount === 0 &&
      isChildOnboardingPending() &&
      location.pathname !== "/profile/child/new"
    ) {
      navigate("/profile/child/new", { state: { from: "onboarding" }, replace: true });
    }
  }, [accessToken, childrenCount, hasHydrated, location.pathname, navigate]);

  return (
    <div className={`flex flex-col w-full relative max-w-[450px] mx-auto min-h-[100dvh] overflow-hidden transition-colors duration-700 ${
      isNightMode ? "bg-[#0F172A] text-white" : "bg-[#F9F5F0]"
    }`}>
      {/* Global Background Layer */}
      <NightBackground />

      <div
        className="flex-1 relative z-10"
        style={{ paddingBottom: "calc(80px + var(--safe-area-bottom))" }}
      >
        <PageTransition key={location.pathname}>
          <Outlet />
        </PageTransition>
      </div>
      <BottomNav />
    </div>
  );
};

export default ParentLayout;