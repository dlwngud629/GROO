import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "gradient-green" | "gradient-teal" | "gradient-mixed" | "kakao";
  size?: "sm" | "md" | "lg" | "xl" | "full" | "none";
  children: React.ReactNode;
  className?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isLoading?: boolean;
}

const Button = ({
  variant = "primary",
  size = "md",
  children,
  className = "",
  leftIcon,
  rightIcon,
  isLoading = false,
  disabled,
  ...props
}: ButtonProps) => {
  const baseStyles = "inline-flex items-center justify-center font-bold transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-[#50483d] text-white hover:bg-[#5d564e] shadow-sm", // groo-brown-1
    secondary: "bg-[#95B48A] text-white hover:bg-[#7a8a5d]", // groo-green-1 (Sage Green)
    outline: "border border-gray-300 text-gray-600 hover:bg-gray-50",
    ghost: "text-gray-500 hover:bg-gray-100 hover:text-gray-700",
    kakao: "bg-[#FEE500] text-[#3C1E1E] hover:bg-[#FDE500] shadow-sm",
    "gradient-green": "bg-gradient-to-br from-[#95B48A] to-[#6B7B4E] text-white shadow-lg",
    "gradient-teal": "bg-gradient-to-br from-teal-500 to-cyan-500 text-white shadow-lg",
    "gradient-mixed": "bg-gradient-to-r from-[#95B48A] via-[#7A8A5D] to-[#50483d] text-white shadow-lg",
  };

  const sizes = {
    sm: "px-4 py-2 text-xs rounded-full",
    md: "px-6 py-3 text-sm rounded-full",
    lg: "px-8 py-4 text-base rounded-full",
    xl: "p-6 text-lg rounded-full",
    full: "w-full py-4 text-[15px] rounded-full",
    none: "",
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <div className="flex items-center gap-2">
          <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>처리 중...</span>
        </div>
      ) : (
        <>
          {leftIcon && <span className="mr-2">{leftIcon}</span>}
          {children}
          {rightIcon && <span className="ml-2">{rightIcon}</span>}
        </>
      )}
    </button>
  );
};

export default Button;

