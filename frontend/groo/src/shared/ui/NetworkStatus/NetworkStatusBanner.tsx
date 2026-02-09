import { useEffect, useRef, useState } from "react";
import { Wifi, WifiOff } from "lucide-react";
import { NETWORK_ERROR_EVENT } from "../../lib/networkEvents";

const RESTORED_TOAST_MS = 2200;
const NETWORK_ERROR_TOAST_MS = 2600;
const NETWORK_ERROR_COOLDOWN_MS = 5000;

const NetworkStatusBanner = () => {
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [showRestoredToast, setShowRestoredToast] = useState(false);
  const [showNetworkErrorToast, setShowNetworkErrorToast] = useState(false);
  const networkErrorCooldownRef = useRef(0);

  useEffect(() => {
    let restoredTimer: ReturnType<typeof setTimeout> | null = null;

    const handleOffline = () => {
      setIsOnline(false);
      setShowRestoredToast(false);
    };

    const handleOnline = () => {
      setIsOnline(true);
      setShowRestoredToast(true);
      if (restoredTimer) {
        clearTimeout(restoredTimer);
      }
      restoredTimer = setTimeout(() => {
        setShowRestoredToast(false);
      }, RESTORED_TOAST_MS);
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      if (restoredTimer) {
        clearTimeout(restoredTimer);
      }
    };
  }, []);

  useEffect(() => {
    let errorTimer: ReturnType<typeof setTimeout> | null = null;

    const handleNetworkError = () => {
      if (!navigator.onLine) return;

      const now = Date.now();
      if (now - networkErrorCooldownRef.current < NETWORK_ERROR_COOLDOWN_MS) {
        return;
      }
      networkErrorCooldownRef.current = now;
      setShowNetworkErrorToast(true);

      if (errorTimer) {
        clearTimeout(errorTimer);
      }
      errorTimer = setTimeout(() => {
        setShowNetworkErrorToast(false);
      }, NETWORK_ERROR_TOAST_MS);
    };

    window.addEventListener(NETWORK_ERROR_EVENT, handleNetworkError as EventListener);

    return () => {
      window.removeEventListener(NETWORK_ERROR_EVENT, handleNetworkError as EventListener);
      if (errorTimer) {
        clearTimeout(errorTimer);
      }
    };
  }, []);

  if (isOnline && !showRestoredToast && !showNetworkErrorToast) {
    return null;
  }

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[2500] pointer-events-none px-4"
      style={{ paddingTop: "calc(8px + var(--safe-area-top))" }}
    >
      <div className="max-w-[450px] mx-auto space-y-2">
        {!isOnline && (
          <div className="pointer-events-auto h-12 rounded-xl bg-[#C85C43] text-white shadow-lg flex items-center justify-between px-4">
            <div className="flex items-center gap-2 text-sm font-bold">
              <WifiOff size={18} />
              <span>오프라인 상태입니다</span>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="text-xs font-black bg-white/20 px-3 py-1.5 rounded-lg active:scale-95 transition-transform"
            >
              다시 시도
            </button>
          </div>
        )}

        {isOnline && showRestoredToast && (
          <div className="h-10 rounded-xl bg-[#3C8D66] text-white shadow-lg flex items-center justify-center gap-2 text-sm font-bold">
            <Wifi size={16} />
            <span>네트워크가 다시 연결되었습니다</span>
          </div>
        )}

        {isOnline && showNetworkErrorToast && (
          <div className="h-10 rounded-xl bg-[#A36B2B] text-white shadow-lg flex items-center justify-center text-sm font-bold">
            네트워크가 불안정합니다. 잠시 후 다시 시도해주세요.
          </div>
        )}
      </div>
    </div>
  );
};

export default NetworkStatusBanner;

