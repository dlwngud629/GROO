import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ModalProps {
  isOpen: boolean;
  message: string;
  onClose: () => void;
  type?: "info" | "error" | "success";
  title?: string;
  showCancel?: boolean;
  cancelText?: string;
  confirmText?: string;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
  isConfirmLoading?: boolean;
  confirmVariant?: "primary" | "danger" | "neutral";
  inputValue?: string;
  onInputChange?: (value: string) => void;
  inputType?: "text" | "password";
  inputPlaceholder?: string;
  inputMaxLength?: number;
  inputError?: string;
}

const Modal = ({
  isOpen,
  message,
  onClose,
  title,
  showCancel = false,
  cancelText = "취소",
  confirmText = "확인",
  onConfirm,
  onCancel,
  isConfirmLoading = false,
  confirmVariant = "primary",
  inputValue,
  onInputChange,
  inputType = "text",
  inputPlaceholder,
  inputMaxLength,
  inputError,
}: ModalProps) => {
  const hasActionButtons = showCancel || !!onConfirm;
  const confirmButtonClass =
    confirmVariant === "danger"
      ? "bg-[#D96B6B] hover:bg-[#C95A5A] text-white"
      : confirmVariant === "neutral"
      ? "bg-[#8B6B4A] hover:bg-[#7B5D3F] text-white"
      : "bg-[#A3C68C] hover:bg-[#95B48A] text-white";

  const handleBackdropClose = () => {
    if (isConfirmLoading) return;
    onClose();
  };

  const handleCancel = () => {
    if (isConfirmLoading) return;
    if (onCancel) {
      onCancel();
      return;
    }
    onClose();
  };

  const handleConfirm = async () => {
    if (isConfirmLoading) return;
    if (onConfirm) {
      await onConfirm();
      return;
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleBackdropClose}
            className="absolute inset-0 bg-black/35 backdrop-blur-sm"
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-[340px] bg-white rounded-[24px] shadow-xl overflow-hidden p-7 text-center"
          >
            {title && (
              <h3 className="text-[18px] font-black text-[#5D564E] mb-3">{title}</h3>
            )}
            <p className="text-[15px] font-bold text-[#5D564E] leading-relaxed whitespace-pre-line">
              {message}
            </p>

            {onInputChange && (
              <div className="mt-5">
                <input
                  type={inputType}
                  value={inputValue ?? ""}
                  onChange={(e) => onInputChange(e.target.value)}
                  placeholder={inputPlaceholder}
                  maxLength={inputMaxLength}
                  className="w-full h-12 rounded-xl border border-[#EADFC8] px-4 text-[14px] font-bold text-[#5D564E] outline-none focus:ring-2 focus:ring-[#A3C68C]/25"
                  autoFocus
                />
                {inputError && (
                  <p className="mt-2 text-[12px] text-[#D96B6B] font-bold text-left">{inputError}</p>
                )}
              </div>
            )}

            {hasActionButtons ? (
              <div className="mt-7 flex gap-2">
                <button
                  onClick={handleCancel}
                  disabled={isConfirmLoading}
                  className="flex-1 h-11 rounded-xl bg-[#F3F4F6] text-[#8B7E74] font-black active:scale-95 transition-transform disabled:opacity-60"
                >
                  {cancelText}
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={isConfirmLoading}
                  className={`flex-1 h-11 rounded-xl font-black active:scale-95 transition-transform disabled:opacity-60 ${confirmButtonClass}`}
                >
                  {isConfirmLoading ? "처리 중..." : confirmText}
                </button>
              </div>
            ) : (
              <button
                onClick={onClose}
                className="mt-7 w-full h-11 bg-[#A3C68C] hover:bg-[#95B48A] text-white font-black rounded-xl active:scale-95 transition-transform"
              >
                {confirmText}
              </button>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
