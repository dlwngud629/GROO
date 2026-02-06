import React from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import Button from "../Button/Button";

interface SignupLayoutProps {
  children: React.ReactNode;
  step: number;
  totalSteps?: number;
  title: React.ReactNode;
  description?: string;
  onBack?: () => void;
  onNext?: () => void;
  nextButtonText?: string;
  isNextDisabled?: boolean;
  isLoading?: boolean;
  footer?: React.ReactNode;
}

const SignupLayout = ({
  children,
  step,
  totalSteps = 6,
  title,
  description,
  onBack,
  onNext,
  nextButtonText = "다음",
  isNextDisabled = false,
  isLoading = false,
  footer,
}: SignupLayoutProps) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="flex flex-col h-screen p-8 bg-white max-w-[450px] mx-auto font-nanum overflow-hidden">
      {/* 헤더 */}
      <header className="flex justify-between items-center mb-10 shrink-0">
        <button
          onClick={handleBack}
          className="w-10 h-10 flex items-center justify-center bg-green-500 rounded-full text-white shadow-md active:scale-90 transition-transform"
        >
          <ChevronLeft size={24} strokeWidth={2.5} />
        </button>
        <span className="text-gray-400 font-bold text-lg">
          {step} / {totalSteps}
        </span>
      </header>

      {/* 타이틀 섹션 */}
      <div className="mb-10 shrink-0">
        <h2 className="text-[26px] font-extrabold leading-tight text-gray-800">
          {title}
        </h2>
        {description && (
          <p className="text-gray-500 mt-2 text-sm font-medium">
            {description}
          </p>
        )}
      </div>

      {/* 본문 섹션 */}
      <div className="flex-1 overflow-y-auto pb-6">
        {children}
      </div>

      {/* 하단 섹션 */}
      <div className="pt-4 shrink-0">
        {footer}
        {onNext && (
          <Button
            variant={isNextDisabled ? "ghost" : "primary"}
            size="full"
            onClick={onNext}
            disabled={isNextDisabled || isLoading}
            className={isNextDisabled ? "bg-gray-200 text-gray-400" : "bg-green-500 text-white"}
          >
            {isLoading ? "처리 중..." : nextButtonText}
          </Button>
        )}
      </div>
    </div>
  );
};

export default SignupLayout;
