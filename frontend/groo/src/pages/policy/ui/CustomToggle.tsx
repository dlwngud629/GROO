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
  return (
    <button
      onClick={onToggle}
      disabled={disabled}
      className={`relative inline-flex h-7 w-14 items-center rounded-full transition-all duration-300 ${
        isOn ? "bg-[#A3C68C] shadow-inner shadow-black/10" : "bg-gray-200 shadow-inner shadow-black/5"
      } ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer active:scale-95"}`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-[0_2px_5px_rgba(0,0,0,0.15)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          isOn ? "translate-x-8" : "translate-x-1"
        }`}
      />
    </button>
  );
};

export default CustomToggle;
