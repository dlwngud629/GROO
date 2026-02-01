import React from "react";

interface Schedule {
  id: number;
  time: string;
  title: string;
  description?: string;
  emoji?: string;
  imageUrl?: string;
}

interface CalendarDetailPageProps {
  schedule: Schedule;
  onClose: () => void;
  onEdit: (schedule: Schedule) => void;
  onDelete: (id: number) => void;
}

const CalendarDetailPage: React.FC<CalendarDetailPageProps> = ({
  schedule,
  onClose,
  onEdit,
  onDelete,
}) => {
  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000] p-5"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-[20px] w-full max-w-[400px] max-h-[80vh] overflow-auto shadow-[0_4px_20px_rgba(0,0,0,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        {schedule.imageUrl && (
          <div className="w-full aspect-video bg-[#F5F5F5] flex items-center justify-center overflow-hidden">
            <img
              src={schedule.imageUrl}
              alt={schedule.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-6">
          <h3 className="text-xl font-bold text-[#333] mb-2 m-0">
            {schedule.title}
          </h3>
          <p className="text-sm text-[#999] mb-4 m-0">{schedule.time}</p>
          {schedule.description && (
            <p className="text-base text-[#666] leading-relaxed m-0">
              {schedule.description}
            </p>
          )}
        </div>

        <div className="flex gap-3 p-6 border-t border-[#E0E0E0]">
          <button
            className="flex-1 py-3.5 bg-white border-2 border-[#333] rounded-xl text-base font-bold text-[#333] cursor-pointer transition-all"
            onClick={() => onEdit(schedule)}
          >
            수정
          </button>
          <button
            className="flex-1 py-3.5 bg-[#333] border-none rounded-xl text-base font-bold text-white cursor-pointer transition-all"
            onClick={() => onDelete(schedule.id)}
          >
            삭제
          </button>
        </div>
      </div>
    </div>
  );
};

export default CalendarDetailPage;
