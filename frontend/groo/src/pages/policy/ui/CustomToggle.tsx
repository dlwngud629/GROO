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
      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-300 ${
        isOn ? "bg-[#A9B591]" : "bg-gray-300"
      } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-300 ${
          isOn ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
};

export default CustomToggle;
