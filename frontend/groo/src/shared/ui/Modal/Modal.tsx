import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ModalProps {
  isOpen: boolean;
  message: string;
  onClose: () => void;
  type?: "info" | "error" | "success";
}

const Modal = ({ isOpen, message, onClose, type = "info" }: ModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-6">
          {/* 배경 블러 및 어둡게 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
          />

          {/* 모달 박스 */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-[320px] bg-white rounded-[24px] shadow-xl overflow-hidden p-8 flex flex-col items-center text-center"
          >
            {/* 메시지 영역 */}
            <p className="text-[16px] font-medium text-gray-800 leading-relaxed mb-8 whitespace-pre-line">
              {message}
            </p>

            {/* 확인 버튼 */}
            <button
              onClick={onClose}
              className="w-full h-12 bg-groo-green-1 text-white font-bold rounded-xl shadow-sm active:scale-95 transition-transform"
            >
              확인
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
