import React, { useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { eventApi } from "../../../shared/api/event";
import { useAuthStore } from "../../../entities/user/model/store";

interface Schedule {
  id: number;
  eventId?: number; // API에서 사용하는 ID
  date: string; // YYYY-MM-DD 형식
  time: string;
  title: string;
  description?: string;
  emoji?: string;
  imageUrl?: string;
}

const CalendarCRUDPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuthStore();

  // location state에서 기존 스케줄 데이터 가져오기
  const existingSchedule = location.state?.schedule as Schedule | undefined;
  const selectedDateFromState = location.state?.selectedDate as
    | Date
    | undefined;
  const isEditMode = !!existingSchedule;

  const [selectedDate] = useState(
    existingSchedule?.date
      ? new Date(existingSchedule.date)
      : selectedDateFromState || new Date(),
  );
  const [title, setTitle] = useState(existingSchedule?.title || "");
  const [time, setTime] = useState(existingSchedule?.time || "");
  const [description, setDescription] = useState(
    existingSchedule?.description || "",
  );
  const [, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    existingSchedule?.imageUrl || null,
  );

  // 이미지 선택 핸들러
  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  // 이미지 파일 변경 핸들러
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // 취소 핸들러
  const handleCancel = () => {
    navigate(-1);
  };

  // 저장 핸들러
  const handleSave = async () => {
    if (!title.trim()) {
      alert("제목을 입력해주세요.");
      return;
    }

    if (!user?.memberId) {
      alert("로그인이 필요합니다.");
      return;
    }

    const formatDate = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    const eventDate = formatDate(selectedDate);
    const eventText = title.trim();

    try {
      if (isEditMode && existingSchedule?.eventId) {
        // 일정 수정
        const response = await eventApi.updateEvent(existingSchedule.eventId, {
          eventDate,
          eventText,
        });

        if (response.code === "SUCCESS") {
          // 이전 페이지로 돌아가기 (목록 새로고침 트리거)
          navigate("/calendar", { state: { updated: true } });
        }
      } else {
        // 일정 등록
        const response = await eventApi.createEvent(user.memberId, {
          eventDate,
          eventText,
        });

        if (response.code === "SUCCESS") {
          // 이전 페이지로 돌아가기 (목록 새로고침 트리거)
          navigate("/calendar", { state: { updated: true } });
        }
      }
    } catch (error) {
      console.error("Failed to save event:", error);
      alert("일정 저장에 실패했습니다.");
    }
  };

  const weekDays = ["일", "월", "화", "수", "목", "금", "토"];

  return (
    <div className="p-5 bg-[#F5F5F5] min-h-screen font-nanum max-w-[450px] mx-auto w-full box-border pb-10">
      {/* 헤더 */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-[#333] m-0 mb-2">
          {selectedDate.getFullYear()}년 {selectedDate.getMonth() + 1}월{" "}
          {selectedDate.getDate()}일 - {weekDays[selectedDate.getDay()]}요일
        </h2>
        {isEditMode && time && (
          <p className="text-base text-[#666] m-0">{time}</p>
        )}
      </div>

      {/* 폼 컨테이너 */}
      <div className="bg-white rounded-2xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.1)] mb-5">
        {/* 시간 입력 */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-[#333] mb-2">
            시간
          </label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full p-3 text-base border border-[#E0E0E0] rounded-lg bg-white box-border outline-none"
            placeholder="시간을 선택하세요"
          />
        </div>

        {/* 제목 입력 */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-[#333] mb-2">
            제목
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-3 text-base border border-[#E0E0E0] rounded-lg bg-white box-border outline-none"
            placeholder="일정 제목을 입력하세요"
          />
        </div>

        {/* 사진 업로드 */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-[#333] mb-2">
            사진 (선택)
          </label>
          <div
            className="w-full aspect-video border-2 border-dashed border-[#CCC] rounded-xl flex items-center justify-center cursor-pointer overflow-hidden bg-[#FAFAFA] transition-all"
            onClick={handleImageClick}
          >
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2">
                <span className="text-5xl">📷</span>
                <span className="text-sm text-[#999]">사진 추가하기</span>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
        </div>

        {/* 내용 입력 */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-[#333] mb-2">
            내용 입력
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-3 text-base border border-[#E0E0E0] rounded-lg bg-white box-border outline-none resize-y font-nanum"
            placeholder="상세 내용을 입력하세요"
            rows={6}
          />
        </div>
      </div>

      {/* 버튼 그룹 */}
      <div className="flex gap-3 mt-5 mb-5">
        <button
          className="flex-1 py-4 bg-white border-2 border-[#E0E0E0] rounded-xl text-base font-bold text-[#666] cursor-pointer transition-all"
          onClick={handleCancel}
        >
          취소
        </button>
        <button
          className="flex-1 py-4 bg-[#333] border-none rounded-xl text-base font-bold text-white cursor-pointer transition-all"
          onClick={handleSave}
        >
          저장
        </button>
      </div>
    </div>
  );
};

export default CalendarCRUDPage;
