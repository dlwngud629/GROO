import React from "react";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
  containerClassName?: string;
  isNightMode?: boolean;
}

const Select = ({
  label,
  error,
  options,
  containerClassName = "",
  isNightMode = false,
  className = "",
  ...props
}: SelectProps) => {
  const arrowColor = isNightMode ? "%23DCE8FF" : "%239CA3AF";
  const nightOptionStyle = isNightMode
    ? { backgroundColor: "#1E293B", color: "#E2E8F0" }
    : undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && <label className="text-sm font-bold text-gray-700 ml-1">{label}</label>}
      <div className="relative">
        <select
          className={`w-full h-14 px-4 border rounded-xl outline-none transition-all font-medium text-gray-800 bg-white appearance-none
            ${
              error
                ? "border-red-500 bg-red-50"
                : isNightMode
                  ? "bg-white/5 text-white border-white/10 focus:border-white/30"
                  : "border-gray-300 focus:border-green-500"
            }
            ${className}`}
          style={{
            backgroundImage:
              `url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27${arrowColor}%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpolyline points=%276 9 12 15 18 9%27%3E%3C/polyline%3E%3C/svg%3E")`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 1rem center",
            backgroundSize: "1.2em",
          }}
          {...props}
        >
          <option value="" disabled style={nightOptionStyle}>
            선택하세요
          </option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} style={nightOptionStyle}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      {error && <span className="text-xs text-red-500 ml-1">{error}</span>}
    </div>
  );
};

export default Select;
