import { useAuthStore } from "../../../entities/user/model/store";

interface CustomToggleProps {
  isOn: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

const CustomToggle = ({
  isOn,
  onToggle,
  disabled = false,
}: CustomToggleProps) => {
  const isNightMode = useAuthStore((state) => state.isNightMode);
  return (
    <button
      onClick={onToggle}
      disabled={disabled}
      className={`relative inline-flex h-7 w-14 items-center rounded-full transition-all duration-300 ${
        isOn
          ? isNightMode
            ? "bg-white/85 shadow-inner shadow-black/20"
            : "bg-[#A3C68C] shadow-inner shadow-black/10"
          : isNightMode
          ? "bg-white/18 shadow-inner shadow-black/25"
          : "bg-gray-200 shadow-inner shadow-black/5"
      } ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer active:scale-95"}`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full shadow-[0_2px_5px_rgba(0,0,0,0.15)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          isNightMode ? "bg-[#F8FAFF]" : "bg-white"
        } ${
          isOn ? "translate-x-8" : "translate-x-1"
        }`}
      />
    </button>
  );
};

export default CustomToggle;
