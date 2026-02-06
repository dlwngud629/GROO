import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: "white" | "glass" | "outline";
  padding?: "none" | "sm" | "md" | "lg";
  rounded?: "md" | "lg" | "xl" | "2xl" | "3xl";
}

const Card = ({
  children,
  className = "",
  variant = "white",
  padding = "md",
  rounded = "3xl",
}: CardProps) => {
  const variants = {
    white: "bg-white shadow-lg border border-white/50",
    glass: "bg-white/60 backdrop-blur-md shadow-sm border border-white/50",
    outline: "bg-transparent border border-gray-200",
  };

  const paddings = {
    none: "p-0",
    sm: "p-3",
    md: "p-5",
    lg: "p-8",
  };

  const roundedCorners = {
    md: "rounded-md",
    lg: "rounded-lg",
    xl: "rounded-xl",
    "2xl": "rounded-2xl",
    "3xl": "rounded-[30px]",
  };

  return (
    <div
      className={`overflow-hidden transition-all ${variants[variant]} ${paddings[padding]} ${roundedCorners[rounded]} ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
