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
    <div className="flex flex-col min-h-[100dvh] bg-[#F9F5F0] max-w-[450px] mx-auto font-nanum overflow-hidden">
      {/* 헤더 */}
      <header
        className="px-6 bg-white/50 backdrop-blur-md border-b border-[#EADFC8]/30 sticky top-0 z-20 flex items-center shrink-0"
        style={{ 
          height: "calc(60px + var(--safe-area-top))",
          paddingTop: "var(--safe-area-top)"
        }}
      >
        <div className="flex justify-between items-center w-full">
          <button
            onClick={handleBack}
            className="w-10 h-10 flex items-center justify-center bg-[#A3C68C] rounded-full text-white shadow-lg shadow-[#A3C68C]/20 active:scale-90 transition-all"
          >
            <ChevronLeft size={22} strokeWidth={3} />
          </button>
          <span className="text-[#8B7E74] font-black text-xs bg-white px-3 py-1 rounded-full border border-[#EADFC8]/50 shadow-sm">
            {step} / {totalSteps}
          </span>
        </div>
      </header>

      <div
        className="flex-1 px-8 pt-10 pb-6 flex flex-col overflow-y-auto animate-in fade-in duration-500"
      >
        {/* 타이틀 섹션 */}
        <div className="mb-10 shrink-0">
          <div className="text-[26px] font-black leading-tight text-[#5D564E] tracking-tight">
            {title}
          </div>
          {description && (
            <p className="text-[#8B7E74] mt-3 text-[13px] font-bold leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* 본문 섹션 */}
        <div className="flex-1">
          {children}
        </div>

        {/* 하단 섹션 */}
        <div className="pt-8 shrink-0">
          {footer}
          {onNext && (
            <Button
              variant="primary"
              size="full"
              onClick={onNext}
              disabled={isNextDisabled || isLoading}
              className={`h-[56px] rounded-[28px] font-black shadow-lg transition-all ${
                isNextDisabled 
                  ? "bg-gray-100 text-gray-300 shadow-none" 
                  : "bg-[#5D564E] text-white shadow-[#5D564E]/20 active:scale-[0.98]"
              }`}
            >
              {isLoading ? (
                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
              ) : nextButtonText}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SignupLayout;

