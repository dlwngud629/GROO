import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  className?: string;
  containerClassName?: string;
  rightElement?: React.ReactNode;
}

const Input = ({
  label,
  error,
  className = "",
  containerClassName = "",
  rightElement,
  ...props
}: InputProps) => {
  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && <label className="text-sm font-bold text-gray-700 ml-1">{label}</label>}
      <div className="relative">
        <input
          className={`w-full h-14 px-4 border rounded-xl outline-none transition-all font-medium text-gray-800 placeholder:text-gray-400
            ${error ? "border-red-500 bg-red-50" : "border-gray-300 focus:border-green-500"}
            ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>
      {error && <span className="text-xs text-red-500 ml-1">{error}</span>}
    </div>
  );
};

export default Input;
