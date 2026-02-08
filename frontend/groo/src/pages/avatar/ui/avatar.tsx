import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  Check,
  Lock,
  RefreshCw,
  Sparkles,
  Stars,
  Volume2,
  VolumeX,
} from "lucide-react";
import { mileageApi } from "../../../shared/api/mileage";
import { useAuthStore } from "../../../entities/user/model/store";
import { memberApi } from "../../../shared/api/member";
import treeBasic from "../../chat/assets/tree_basic.png";
import { NightBackground } from "../../main/ui/components/NightBackground";
import Modal from "../../../shared/ui/Modal/Modal";
import Button from "../../../shared/ui/Button/Button";

type AvatarCategory = "hat" | "glasses" | "outfit" | "shoes";
type AvatarRarity = "common" | "rare" | "epic";

interface AvatarItem {
  id: number;
  name: string;
  icon: string;
  category: AvatarCategory;
  rarity: AvatarRarity;
  unlockCost: number;
}

const CATEGORY_ORDER: AvatarCategory[] = ["hat", "glasses", "outfit", "shoes"];

const CATEGORY_META: Record<AvatarCategory, { label: string; emoji: string }> = {
  hat: { label: "모자", emoji: "🎩" },
  glasses: { label: "안경", emoji: "👓" },
  outfit: { label: "의상", emoji: "👕" },
  shoes: { label: "신발", emoji: "👟" },
};

const RARITY_META: Record<
  AvatarRarity,
  { label: string; chipClass: string; borderClass: string }
> = {
  common: {
    label: "일반",
    chipClass: "bg-[#F7F4EE] text-[#8B7E74]",
    borderClass: "border-[#EADFC8]",
  },
  rare: {
    label: "희귀",
    chipClass: "bg-[color-mix(in_oklab,#A3C68C_20%,white)] text-[#6F8F74]",
    borderClass: "border-[#A3C68C]/70",
  },
  epic: {
    label: "전설",
    chipClass: "bg-[color-mix(in_oklab,#C7854A_18%,white)] text-[#9A6438]",
    borderClass: "border-[#C7854A]/70",
  },
};

const AVATAR_ITEMS: AvatarItem[] = [
  { id: 1, name: "꽃 모자", icon: "🌸", category: "hat", rarity: "common", unlockCost: 0 },
  { id: 2, name: "별 모자", icon: "⭐", category: "hat", rarity: "rare", unlockCost: 3 },
  { id: 3, name: "왕관", icon: "👑", category: "hat", rarity: "epic", unlockCost: 6 },
  { id: 4, name: "둥근 안경", icon: "🤓", category: "glasses", rarity: "common", unlockCost: 0 },
  { id: 5, name: "하트 안경", icon: "😍", category: "glasses", rarity: "rare", unlockCost: 3 },
  { id: 6, name: "별빛 선글라스", icon: "🕶️", category: "glasses", rarity: "epic", unlockCost: 6 },
  { id: 7, name: "기본 티셔츠", icon: "👕", category: "outfit", rarity: "common", unlockCost: 0 },
  { id: 8, name: "우주복", icon: "🧑‍🚀", category: "outfit", rarity: "rare", unlockCost: 4 },
  { id: 9, name: "슈퍼 히어로", icon: "🦸", category: "outfit", rarity: "epic", unlockCost: 7 },
  { id: 10, name: "운동화", icon: "👟", category: "shoes", rarity: "common", unlockCost: 0 },
  { id: 11, name: "부츠", icon: "🥾", category: "shoes", rarity: "rare", unlockCost: 3 },
  { id: 12, name: "로켓 부츠", icon: "🚀", category: "shoes", rarity: "epic", unlockCost: 6 },
];

const createInitialSelection = (): Record<AvatarCategory, number | null> => ({
  hat: 1,
  glasses: 4,
  outfit: 7,
  shoes: 10,
});

const getSafeLocalStorage = () => {
  if (typeof window === "undefined") return null;
  return window.localStorage;
};

const renderGlobalLayer = (layer: ReactNode) => {
  if (typeof document === "undefined") return null;
  return createPortal(layer, document.body);
};

const buildAvatarDataUrl = (
  selectedByCategory: Record<AvatarCategory, number | null>,
) => {
  const selectedItems = CATEGORY_ORDER.map((category) =>
    AVATAR_ITEMS.find((item) => item.id === selectedByCategory[category]),
  ).filter((item): item is AvatarItem => Boolean(item));

  const head = selectedItems.find((item) => item.category === "hat")?.icon ?? "";
  const glasses =
    selectedItems.find((item) => item.category === "glasses")?.icon ?? "";
  const outfit =
    selectedItems.find((item) => item.category === "outfit")?.icon ?? "";
  const shoes = selectedItems.find((item) => item.category === "shoes")?.icon ?? "";

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F7F5EF"/>
        <stop offset="100%" stop-color="#EAF4E7"/>
      </linearGradient>
    </defs>
    <rect width="256" height="256" rx="56" fill="url(#bg)"/>
    <circle cx="128" cy="128" r="72" fill="#ffffff" opacity="0.92"/>
    <text x="128" y="88" font-size="34" text-anchor="middle">${head}</text>
    <text x="128" y="130" font-size="36" text-anchor="middle">🌳</text>
    <text x="128" y="162" font-size="26" text-anchor="middle">${glasses}</text>
    <text x="128" y="196" font-size="30" text-anchor="middle">${outfit}</text>
    <text x="128" y="228" font-size="24" text-anchor="middle">${shoes}</text>
  </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const AvatarPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser } = useAuthStore();
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const audioContextRef = useRef<AudioContext | null>(null);

  const [activeCategory, setActiveCategory] = useState<AvatarCategory>("hat");
  const [selectedByCategory, setSelectedByCategory] = useState<
    Record<AvatarCategory, number | null>
  >(createInitialSelection);
  const [unlockedItemIds, setUnlockedItemIds] = useState<number[]>([]);
  const [pulseItemId, setPulseItemId] = useState<number | null>(null);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [unlockTarget, setUnlockTarget] = useState<AvatarItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [shouldNavigateAfterAlertClose, setShouldNavigateAfterAlertClose] =
    useState(false);

  const userIdKey = user?.memberId ?? 0;
  const unlockedStorageKey = `avatar-unlocked:${userIdKey}`;
  const selectedStorageKey = `avatar-selected:${userIdKey}`;

  const showAlert = (message: string, navigateAfterClose = false) => {
    setModalMessage(message);
    setShouldNavigateAfterAlertClose(navigateAfterClose);
    setIsModalOpen(true);
  };

  const closeAlert = () => {
    const nextMove = shouldNavigateAfterAlertClose;
    setIsModalOpen(false);
    setShouldNavigateAfterAlertClose(false);
    if (nextMove) {
      navigate("/main/children", {
        state: location.state?.selectedChildId
          ? { selectedChildId: location.state.selectedChildId }
          : undefined,
      });
    }
  };

  const selectedItems = useMemo(
    () =>
      CATEGORY_ORDER.map((category) =>
        AVATAR_ITEMS.find((item) => item.id === selectedByCategory[category]),
      ).filter((item): item is AvatarItem => Boolean(item)),
    [selectedByCategory],
  );

  const itemsInActiveCategory = useMemo(
    () => AVATAR_ITEMS.filter((item) => item.category === activeCategory),
    [activeCategory],
  );

  const mileage = user?.mileage ?? 0;
  const totalPremiumItemCount = AVATAR_ITEMS.filter(
    (item) => item.unlockCost > 0,
  ).length;

  const isUnlocked = (item: AvatarItem) =>
    item.unlockCost === 0 || unlockedItemIds.includes(item.id);

  const triggerHaptic = (duration = 10) => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(duration);
    }
  };

  const playSound = (
    frequencies: number[],
    stepDuration = 0.07,
    volume = 0.03,
    waveform: OscillatorType = "sine",
  ) => {
    if (!soundEnabled || typeof window === "undefined") return;

    try {
      const AudioContextCtor =
        (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextCtor) return;

      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContextCtor();
      }

      const ctx = audioContextRef.current;
      if (!ctx) return;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      const now = ctx.currentTime;
      frequencies.forEach((frequency, index) => {
        const startTime = now + index * stepDuration;
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();

        oscillator.type = waveform;
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + stepDuration);

        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start(startTime);
        oscillator.stop(startTime + stepDuration);
      });
    } catch (error) {
      console.error("Sound playback failed:", error);
    }
  };

  useEffect(() => {
    const storage = getSafeLocalStorage();
    if (!storage || !userIdKey) return;

    try {
      const unlockedRaw = storage.getItem(unlockedStorageKey);
      let validUnlockedIds: number[] = [];
      if (unlockedRaw) {
        const parsed = JSON.parse(unlockedRaw);
        if (Array.isArray(parsed)) {
          validUnlockedIds = parsed
            .map((value) => Number(value))
            .filter((id) => AVATAR_ITEMS.some((item) => item.id === id));
          setUnlockedItemIds(validUnlockedIds);
        }
      }

      const selectedRaw = storage.getItem(selectedStorageKey);
      if (selectedRaw) {
        const parsed = JSON.parse(selectedRaw);
        if (parsed && typeof parsed === "object") {
          const nextSelection = createInitialSelection();
          CATEGORY_ORDER.forEach((category) => {
            const parsedId = Number(parsed[category]);
            if (
              Number.isFinite(parsedId) &&
              AVATAR_ITEMS.some((item) => item.id === parsedId) &&
              (() => {
                const selectedItem = AVATAR_ITEMS.find(
                  (item) => item.id === parsedId,
                );
                if (!selectedItem) return false;
                return (
                  selectedItem.unlockCost === 0 ||
                  validUnlockedIds.includes(selectedItem.id)
                );
              })()
            ) {
              nextSelection[category] = parsedId;
            }
          });
          setSelectedByCategory(nextSelection);
        }
      }
    } catch (error) {
      console.error("Failed to restore avatar state:", error);
    }
  }, [selectedStorageKey, unlockedStorageKey, userIdKey]);

  useEffect(() => {
    const storage = getSafeLocalStorage();
    if (!storage || !userIdKey) return;
    storage.setItem(unlockedStorageKey, JSON.stringify(unlockedItemIds));
  }, [unlockedItemIds, unlockedStorageKey, userIdKey]);

  useEffect(() => {
    const storage = getSafeLocalStorage();
    if (!storage || !userIdKey) return;
    storage.setItem(selectedStorageKey, JSON.stringify(selectedByCategory));
  }, [selectedByCategory, selectedStorageKey, userIdKey]);

  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        void audioContextRef.current.close();
      }
    };
  }, []);

  const toggleItem = (item: AvatarItem) => {
    if (!isUnlocked(item)) {
      setUnlockTarget(item);
      triggerHaptic(18);
      playSound([180, 140], 0.06, 0.02, "triangle");
      return;
    }

    setSelectedByCategory((prev) => ({
      ...prev,
      [item.category]: prev[item.category] === item.id ? null : item.id,
    }));
    setPulseItemId(item.id);
    window.setTimeout(() => setPulseItemId(null), 220);

    triggerHaptic(10);
    playSound([560, 720], 0.05, 0.02, "triangle");
  };

  const handleResetSelection = () => {
    setSelectedByCategory(createInitialSelection());
    triggerHaptic(10);
    playSound([320], 0.05, 0.02, "square");
  };

  const handleUnlock = async () => {
    if (!unlockTarget || isUnlocking) return;

    if (mileage < unlockTarget.unlockCost) {
      showAlert(
        `마일리지가 부족해요. ${unlockTarget.unlockCost} M 필요 (현재 ${mileage} M)`,
      );
      return;
    }

    setIsUnlocking(true);
    try {
      const response = await mileageApi.deduct(unlockTarget.unlockCost);
      if (response.code !== "SUCCESS") {
        showAlert("잠금 해제 처리에 실패했습니다.");
        return;
      }

      if (user) {
        setUser({ ...user, mileage: response.data.mileage });
      }

      setUnlockedItemIds((prev) =>
        prev.includes(unlockTarget.id) ? prev : [...prev, unlockTarget.id],
      );
      setSelectedByCategory((prev) => ({
        ...prev,
        [unlockTarget.category]: unlockTarget.id,
      }));

      triggerHaptic(18);
      playSound([620, 780, 980], 0.06, 0.03, "triangle");
      setUnlockTarget(null);
    } catch (error) {
      console.error("Failed to unlock item:", error);
      showAlert("잠금 해제 처리 중 오류가 발생했습니다.");
    } finally {
      setIsUnlocking(false);
    }
  };

  const handleConfirmApply = async () => {
    if (selectedItems.length === 0) {
      showAlert("적용할 아이템을 하나 이상 선택해주세요.");
      return;
    }

    setIsSubmitting(true);
    try {
      const avatarProfileImageUrl = buildAvatarDataUrl(selectedByCategory);
      await memberApi.updateMe({ profileImageUrl: avatarProfileImageUrl });

      const memberRes = await memberApi.getMe();
      if (memberRes.code === "SUCCESS") {
        setUser(memberRes.data);
      }

      playSound([480, 620, 760, 920], 0.06, 0.03, "triangle");
      triggerHaptic(20);
      setShowConfirmModal(false);
      showAlert("꾸미기 완료! 아바타가 서버에 저장됐어요.", true);
    } catch (error) {
      console.error("Failed to apply avatar customization:", error);
      showAlert("꾸미기 적용에 실패했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewBadgePositionClass: Record<AvatarCategory, string> = {
    hat: "left-1/2 -translate-x-1/2 -top-3",
    glasses: "-left-2 top-1/2 -translate-y-1/2",
    outfit: "left-1/2 -translate-x-1/2 -bottom-3",
    shoes: "-right-2 top-1/2 -translate-y-1/2",
  };

  return (
    <>
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={closeAlert} />

      <div className={`min-h-[100dvh] transition-colors duration-700 font-nanum max-w-[450px] mx-auto relative overflow-hidden ${isNightMode ? "bg-[#0F172A] text-white" : "bg-[#F9F5F0] text-[#5D564E]"}`}>
        <NightBackground />
        
        <header 
          className={`px-5 backdrop-blur-md sticky top-0 z-20 border-b flex items-center justify-between transition-colors duration-500 ${isNightMode ? "bg-[#0F172A]/50 border-white/10" : "bg-white/75 border-[#EADFC8]/40"}`}
          style={{ 
            height: "calc(60px + var(--safe-area-top))",
            paddingTop: "var(--safe-area-top)"
          }}
        >
          <button
            onClick={() =>
              navigate("/main/children", {
                state: location.state?.selectedChildId
                  ? { selectedChildId: location.state.selectedChildId }
                  : undefined,
              })
            }
            className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm active:scale-95 transition-all relative z-10 ${isNightMode ? "bg-white/10 border-white/20" : "bg-white/90 border-[#EADFC8]"}`}
            aria-label="뒤로가기"
          >
            <ArrowLeft size={22} className={isNightMode ? "text-white" : "text-[#6F8F74]"} strokeWidth={2.6} />
          </button>
          <h1 className={`text-lg groo-header-title opacity-90 relative z-10 ${isNightMode ? "text-white" : ""}`}>쑥쑥이 꾸미기</h1>
          <button
            onClick={() => setSoundEnabled((prev) => !prev)}
            className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm active:scale-95 transition-all relative z-10 ${isNightMode ? "bg-white/10 border-white/20 text-white" : "bg-white/90 border-[#EADFC8] text-[#8B7E74]"}`}
            aria-label="사운드 토글"
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </header>

        <main className="px-5 pt-5 pb-[calc(18px+var(--safe-area-bottom))] space-y-4 relative z-10">
          <section className={`rounded-3xl border p-4 shadow-sm transition-all duration-500 ${isNightMode ? "bg-white/5 border-white/10 backdrop-blur-xl" : "bg-white/90 border-[#EADFC8]/70"}`}>
            <div className={`flex items-center justify-between text-[13px] font-bold ${isNightMode ? "text-white/70" : "text-[#5D564E]"}`}>
              <span>보유 마일리지</span>
              <span className={isNightMode ? "text-[#A3C68C]" : "text-[#6F8F74]"}>{mileage} M</span>
            </div>
            <div className={`mt-2 h-[1px] ${isNightMode ? "bg-white/10" : "bg-[#F1EBE1]"}`} />
            <div className="mt-2 flex items-center justify-between text-[12px]">
              <span className={isNightMode ? "text-white/40" : "text-[#8B7E74]"}>선택 아이템 {selectedItems.length}개</span>
              <span className={`font-extrabold ${isNightMode ? "text-[#A3C68C]" : "text-[#6F8F74]"}`}>자유 적용 가능</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-[12px]">
              <span className={isNightMode ? "text-white/40" : "text-[#8B7E74]"}>잠금 해제 완료</span>
              <span className={`font-extrabold ${isNightMode ? "text-[#F4A261]" : "text-[#C7854A]"}`}>
                {unlockedItemIds.length} / {totalPremiumItemCount}
              </span>
            </div>
          </section>

          <section className={`rounded-[30px] border p-5 shadow-sm transition-all duration-500 ${isNightMode ? "bg-white/5 border-white/10 backdrop-blur-xl" : "bg-white border-[#EADFC8]/70"}`}>
            <div className="flex items-center justify-between mb-3">
              <p className={`text-sm font-black flex items-center gap-1.5 ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>
                <Sparkles size={16} className="text-[#A3C68C]" />
                미리보기
              </p>
              <button
                onClick={handleResetSelection}
                className={`text-[11px] font-black px-2.5 py-1 rounded-full transition-all ${isNightMode ? "bg-white/10 text-white/60 hover:bg-white/20 hover:text-white" : "bg-[#F7F4EE] text-[#8B7E74]"}`}
              >
                전체 초기화
              </button>
            </div>

            <div className={`relative w-full max-w-[290px] mx-auto aspect-square rounded-[28px] border overflow-hidden transition-all ${isNightMode ? "bg-white/5 border-white/10" : "bg-[linear-gradient(180deg,color-mix(in_oklab,#A3C68C_18%,white)_0%,#ffffff_70%)] border-[#EADFC8]/70"}`}>
              <img
                src={treeBasic}
                alt="쑥쑥이"
                className="w-full h-full object-contain p-4"
              />

              {CATEGORY_ORDER.map((category) => {
                const selectedId = selectedByCategory[category];
                if (!selectedId) return null;
                const item = AVATAR_ITEMS.find((value) => value.id === selectedId);
                if (!item) return null;
                return (
                  <div
                    key={category}
                    className={`absolute ${previewBadgePositionClass[category]} w-10 h-10 rounded-full border shadow-sm flex items-center justify-center text-xl transition-all ${isNightMode ? "bg-[#1E293B] border-white/20" : "bg-white border-[#EADFC8]"}`}
                  >
                    {item.icon}
                  </div>
                );
              })}
            </div>
          </section>

          <section className={`rounded-3xl border p-4 shadow-sm transition-all duration-500 ${isNightMode ? "bg-white/5 border-white/10 backdrop-blur-xl" : "bg-white/90 border-[#EADFC8]/70"}`}>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {CATEGORY_ORDER.map((category) => {
                const meta = CATEGORY_META[category];
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`shrink-0 px-4 h-10 rounded-full text-sm font-black transition-all border ${
                      isActive
                        ? (isNightMode ? "border-white text-white bg-white/20" : "border-[#A3C68C] text-[#6F8F74] bg-[color-mix(in_oklab,#A3C68C_18%,white)]")
                        : (isNightMode ? "border-white/10 text-white/40 bg-white/5" : "border-[#EADFC8] text-[#8B7E74] bg-white")
                    }`}
                  >
                    {meta.emoji} {meta.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-3 mt-4">
              {itemsInActiveCategory.map((item) => {
                const selected = selectedByCategory[item.category] === item.id;
                const unlocked = isUnlocked(item);
                const rarityMeta = RARITY_META[item.rarity];

                return (
                  <button
                    key={item.id}
                    onClick={() => toggleItem(item)}
                    className={`relative rounded-2xl border p-3 transition-all text-left ${
                      selected
                        ? (isNightMode ? "border-white bg-white/20 shadow-lg shadow-white/5 -translate-y-[1px]" : "border-[#A3C68C] bg-[color-mix(in_oklab,#A3C68C_14%,white)] shadow-sm -translate-y-[1px]")
                        : unlocked
                          ? (isNightMode ? "border-white/10 bg-white/5" : `${rarityMeta.borderClass} bg-white`)
                          : (isNightMode ? "border-white/5 bg-black/20 opacity-40" : "border-[#EADFC8] bg-[#FAF8F3] opacity-85")
                    } ${pulseItemId === item.id ? "scale-[1.03]" : "scale-100"}`}
                  >
                    <span
                      className={`absolute top-2 left-2 text-[10px] px-1.5 py-0.5 rounded-full font-black ${isNightMode ? "bg-white/10 text-white/70" : rarityMeta.chipClass}`}
                    >
                      {rarityMeta.label}
                    </span>

                    {!unlocked && (
                      <span className={`absolute top-2 right-2 w-6 h-6 rounded-full border flex items-center justify-center transition-all ${isNightMode ? "bg-white/10 border-white/20 text-white" : "bg-white border-[#EADFC8] text-[#8B7E74]"}`}>
                        <Lock size={12} />
                      </span>
                    )}

                    <div className={`mt-3 w-10 h-10 rounded-xl flex items-center justify-center text-2xl transition-all ${isNightMode ? "bg-white/10" : "bg-[#F7F4EE]"}`}>
                      {item.icon}
                    </div>
                    <p className={`mt-2 text-[12px] font-black truncate ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>
                      {item.name}
                    </p>
                    <p className={`text-[11px] font-bold ${isNightMode ? "text-white/30" : "text-[#8B7E74]"}`}>무료 적용</p>
                    {!unlocked && (
                      <p className={`text-[10px] font-black mt-0.5 ${isNightMode ? "text-[#F4A261]" : "text-[#C7854A]"}`}>
                        잠금 해제 {item.unlockCost} M
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedItems.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {selectedItems.map((item) => (
                  <span
                    key={item.id}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${isNightMode ? "bg-white/10 text-white/70" : "bg-[#F7F4EE] text-[#6F8F74]"}`}
                  >
                    {item.icon} {item.name}
                  </span>
                ))}
              </div>
            )}
          </section>
        </main>

        <footer className={`sticky bottom-0 w-full px-5 pt-3 pb-[calc(12px+var(--safe-area-bottom))] z-10 transition-all ${isNightMode ? "bg-gradient-to-t from-[#0F172A] via-[#0F172A] to-transparent" : "bg-gradient-to-t from-[#F9F5F0] via-[#F9F5F0] to-transparent"}`}>
          <div className={`rounded-2xl border p-3 flex items-center gap-3 transition-all ${isNightMode ? "bg-[#1E293B] border-white/10 shadow-xl" : "bg-white border-[#EADFC8]/70 shadow-sm"}`}>
            <div className="flex-1">
              <p className={`text-[11px] font-bold ${isNightMode ? "text-white/40" : "text-[#8B7E74]"}`}>선택 완료</p>
              <p className={`text-sm font-black ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>{selectedItems.length}개</p>
            </div>
            <button
              onClick={() => setShowConfirmModal(true)}
              disabled={selectedItems.length === 0}
              className={`h-11 px-5 rounded-xl text-sm font-black transition-all ${
                selectedItems.length === 0
                  ? (isNightMode ? "bg-white/5 text-white/20" : "bg-gray-100 text-gray-300")
                  : (isNightMode ? "bg-white text-[#0F172A] hover:bg-white/90" : "bg-[#5D564E] text-white active:scale-[0.98]")
              }`}
            >
              적용하기
            </button>
          </div>
        </footer>

        {showConfirmModal &&
          renderGlobalLayer(
            <div className="fixed inset-0 w-screen h-[100dvh] z-[220] bg-black/60 backdrop-blur-sm flex items-center justify-center p-5 overflow-y-auto animate-in fade-in">
            <div className={`w-full max-w-[360px] rounded-[28px] border p-5 shadow-2xl animate-in zoom-in-95 ${isNightMode ? "bg-[#1E293B] border-white/10" : "bg-[#FFFCF8] border-[#EADFC8]/80"}`}>
              <h3 className={`text-lg font-black text-center ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>
                이대로 적용할까요?
              </h3>
              <p className={`text-center text-[12px] font-bold mt-1 ${isNightMode ? "text-white/40" : "text-[#8B7E74]"}`}>
                선택 아이템 {selectedItems.length}개
              </p>

              <div className={`mt-4 rounded-2xl border p-3 ${isNightMode ? "bg-white/5 border-white/10" : "bg-white border-[#EADFC8]/70"}`}>
                <div className="flex flex-wrap gap-2">
                  {selectedItems.map((item) => (
                    <span
                      key={item.id}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[12px] font-bold transition-all ${isNightMode ? "bg-white/10 text-white/80" : "bg-[#F7F4EE] text-[#5D564E]"}`}
                    >
                      {item.icon} {item.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex gap-2.5">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  disabled={isSubmitting}
                  className={`flex-1 h-11 rounded-xl border text-sm font-black transition-all ${isNightMode ? "bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white" : "bg-white border-[#EADFC8] text-[#8B7E74]"}`}
                >
                  취소
                </button>
                <button
                  onClick={handleConfirmApply}
                  disabled={isSubmitting}
                  className={`flex-1 h-11 rounded-xl text-sm font-black flex items-center justify-center gap-1.5 transition-all ${
                    isSubmitting
                      ? "bg-gray-100 text-gray-300"
                      : (isNightMode ? "bg-white text-[#0F172A] hover:bg-white/90" : "bg-[#5D564E] text-white")
                  }`}
                >
                  <Check size={16} />
                  {isSubmitting ? "적용중" : "확정"}
                </button>
              </div>
            </div>
            </div>,
          )}

        {unlockTarget &&
          renderGlobalLayer(
            <div className="fixed inset-0 w-screen h-[100dvh] z-[230] bg-black/60 backdrop-blur-sm flex items-center justify-center p-5 overflow-y-auto animate-in fade-in">
            <div className={`w-full max-w-[340px] rounded-[24px] border p-5 shadow-2xl animate-in zoom-in-95 ${isNightMode ? "bg-[#1E293B] border-white/10" : "bg-white border-[#EADFC8]/80"}`}>
              <h3 className={`text-base font-black text-center flex items-center justify-center gap-1.5 ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>
                <Stars size={16} className="text-[#C7854A]" />
                아이템 잠금 해제
              </h3>
              <p className={`mt-1 text-center text-[12px] font-bold ${isNightMode ? "text-white/40" : "text-[#8B7E74]"}`}>
                {unlockTarget.icon} {unlockTarget.name}
              </p>

              <div className={`mt-4 rounded-2xl border p-3 text-[12px] font-bold ${isNightMode ? "bg-white/5 border-white/10 text-white/70" : "bg-[#F9F5F0] border-[#EADFC8]/70 text-[#5D564E]"}`}>
                <p>잠금 해제 비용: {unlockTarget.unlockCost} M</p>
                <p className="mt-1">
                  잠금 해제 후 잔여: {mileage - unlockTarget.unlockCost} M
                </p>
              </div>

              <div className="mt-5 flex gap-2.5">
                <button
                  onClick={() => setUnlockTarget(null)}
                  disabled={isUnlocking}
                  className={`flex-1 h-10 rounded-xl border text-sm font-black transition-all ${isNightMode ? "bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white" : "bg-white border-[#EADFC8] text-[#8B7E74]"}`}
                >
                  취소
                </button>
                <button
                  onClick={handleUnlock}
                  disabled={isUnlocking || mileage < unlockTarget.unlockCost}
                  className={`flex-1 h-10 rounded-xl text-sm font-black transition-all ${
                    isUnlocking || mileage < unlockTarget.unlockCost
                      ? "bg-gray-100 text-gray-300"
                      : (isNightMode ? "bg-white text-[#0F172A] hover:bg-white/90" : "bg-[#5D564E] text-white")
                  }`}
                >
                  {isUnlocking ? "해제중" : "잠금 해제"}
                </button>
              </div>
            </div>
            </div>,
          )}
      </div>
    </>
  );
};

export default AvatarPage;