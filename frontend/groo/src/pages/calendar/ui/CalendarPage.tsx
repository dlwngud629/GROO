import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import BottomNav from "../../../widgets/BottomNav/ui/BottomNav";
import { eventApi, type Event } from "../../../shared/api/event";
import { useAuthStore } from "../../../entities/user/model/store";

// 스케줄 타입 정의 (API Event 확장)
interface Schedule extends Event {
  id: number;
  date: string;
  title: string;
  time?: string;
  description?: string;
  emoji?: string;
  imageUrl?: string;
}

const CalendarPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(
    null,
  );
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  // 일정 목록 조회
  const fetchEvents = useCallback(async () => {
    if (!user?.memberId) return;

    try {
      const year = currentDate.getFullYear();
      const month = String(currentDate.getMonth() + 1).padStart(2, "0");
      const monthParam = `${year}-${month}`;

      const response = await eventApi.getEvents(user.memberId, monthParam);

      if (response.code === "SUCCESS" && response.data.items) {
        // Event 타입을 Schedule 타입으로 변환
        const convertedSchedules: Schedule[] = response.data.items.map(
          (event) => ({
            id: event.eventId,
            date: event.eventDate,
            title: event.eventText,
            memberId: event.memberId,
            eventId: event.eventId,
            eventDate: event.eventDate,
            eventText: event.eventText,
          }),
        );
        setSchedules(convertedSchedules);
      }
    } catch (error) {
      console.error("Failed to fetch events:", error);
    }
  }, [user?.memberId, currentDate]);

  // 현재 월이 변경될 때마다 일정 목록 조회
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // 스케줄 추가/수정 후 돌아왔을 때 처리 (목록 다시 불러오기)
  useEffect(() => {
    if (location.state?.updated) {
      fetchEvents();
      // state 초기화 (뒤로가기 시 중복 처리 방지)
      window.history.replaceState({}, document.title);
    }
  }, [location.state, fetchEvents]);

  // 선택된 날짜의 스켄줄 필터링
  const filteredSchedules = schedules.filter((schedule) => {
    if (!selectedDate) return false;
    const scheduleDate = new Date(schedule.date);
    return (
      scheduleDate.getFullYear() === selectedDate.getFullYear() &&
      scheduleDate.getMonth() === selectedDate.getMonth() &&
      scheduleDate.getDate() === selectedDate.getDate()
    );
  });

  // 특정 날짜에 스켄줄이 있는지 확인
  const hasScheduleOnDate = (year: number, month: number, day: number) => {
    return schedules.some((schedule) => {
      const scheduleDate = new Date(schedule.date);
      return (
        scheduleDate.getFullYear() === year &&
        scheduleDate.getMonth() === month &&
        scheduleDate.getDate() === day
      );
    });
  };

  // 달력 렌더링 함수
  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];

    // 빈 칸 추가 (이전 달)
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="aspect-square"></div>);
    }

    // 날짜 추가
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
      const isToday =
        day === today.getDate() &&
        month === today.getMonth() &&
        year === today.getFullYear();
      const isSelected =
        selectedDate &&
        day === selectedDate.getDate() &&
        month === selectedDate.getMonth() &&
        year === selectedDate.getFullYear();
      const hasSchedule = hasScheduleOnDate(year, month, day);

      days.push(
        <div
          key={day}
          className={`aspect-square flex flex-col items-center justify-center text-sm text-[#333] cursor-pointer rounded-lg transition-colors relative gap-0.5 ${
            isToday ? "bg-[#333] text-white font-bold" : ""
          } ${isSelected ? "bg-[#A5B68D] text-white font-bold" : ""}`}
          onClick={() => setSelectedDate(new Date(year, month, day))}
        >
          <span>{day}</span>
          {hasSchedule && (
            <div className="w-1 h-1 rounded-full bg-[#FF6B6B]"></div>
          )}
        </div>,
      );
    }

    return days;
  };

  // 스케줄 클릭 핸들러
  const handleScheduleClick = (schedule: Schedule) => {
    setSelectedSchedule(schedule);
  };

  // 스케줄 추가 핸들러
  const handleAddSchedule = () => {
    navigate("/calendar/crud", {
      state: { selectedDate },
    });
  };
  // 이전 달로 이동
  const handlePreviousMonth = () => {
    const newDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - 1,
      1,
    );
    setCurrentDate(newDate);
    // 선택된 날짜도 해당 달의 1일로 변경
    setSelectedDate(newDate);
  };

  // 다음 달로 이동
  const handleNextMonth = () => {
    const newDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      1,
    );
    setCurrentDate(newDate);
    // 선택된 날짜도 해당 달의 1일로 변경
    setSelectedDate(newDate);
  };
  const monthNames = [
    "1월",
    "2월",
    "3월",
    "4월",
    "5월",
    "6월",
    "7월",
    "8월",
    "9월",
    "10월",
    "11월",
    "12월",
  ];
  const weekDays = ["일", "월", "화", "수", "목", "금", "토"];

  return (
    <div className="p-5 bg-[#F5F5F5] min-h-screen font-nanum pb-[120px] max-w-[450px] mx-auto w-full box-border">
      {/* 상세 페이지 오버레이 */}
      {selectedSchedule && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000] p-5"
          onClick={() => setSelectedSchedule(null)}
        >
          <div
            className="bg-white rounded-[20px] w-full max-w-[400px] max-h-[80vh] overflow-auto shadow-[0_4px_20px_rgba(0,0,0,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedSchedule.imageUrl && (
              <div className="w-full aspect-video bg-[#F5F5F5] flex items-center justify-center">
                <img
                  src={selectedSchedule.imageUrl}
                  alt={selectedSchedule.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-6">
              <h3 className="text-xl font-bold text-[#333] mb-2">
                {selectedSchedule.title}
              </h3>
              <p className="text-sm text-[#999] mb-4">
                {selectedSchedule.time}
              </p>
              {selectedSchedule.description && (
                <p className="text-base text-[#666] leading-relaxed">
                  {selectedSchedule.description}
                </p>
              )}
            </div>

            <div className="flex gap-3 p-6 border-t border-[#E0E0E0]">
              <button
                className="flex-1 py-3.5 bg-white border-2 border-[#333] rounded-xl text-base font-bold text-[#333] cursor-pointer transition-all"
                onClick={() => {
                  navigate("/calendar/crud", {
                    state: { schedule: selectedSchedule },
                  });
                  setSelectedSchedule(null);
                }}
              >
                수정
              </button>
              <button
                className="flex-1 py-3.5 bg-[#333] border-none rounded-xl text-base font-bold text-white cursor-pointer transition-all"
                onClick={async () => {
                  if (!selectedSchedule?.eventId) return;

                  try {
                    const response = await eventApi.deleteEvent(
                      selectedSchedule.eventId,
                    );
                    if (response.code === "SUCCESS") {
                      // 삭제 성공 시 목록에서 제거
                      setSchedules(
                        schedules.filter((s) => s.id !== selectedSchedule.id),
                      );
                      setSelectedSchedule(null);
                    }
                  } catch (error) {
                    console.error("Failed to delete event:", error);
                    alert("일정 삭제에 실패했습니다.");
                  }
                }}
              >
                삭제
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 상단 헤더 */}
      <div className="flex items-center justify-between mt-0 mb-[30px] h-[50px] relative flex-shrink-0">
        <div className="w-[35px]"></div>
        <img
          src="/Logo_groo.png"
          alt="Groo"
          className="h-[35px] object-contain block absolute left-1/2 -translate-x-1/2"
        />
        <div className="w-[35px]"></div>
      </div>

      {/* 달력 */}
      <div className="bg-white rounded-2xl p-5 mb-5 shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
        <div className="mb-4 flex items-center justify-between">
          <button
            onClick={handlePreviousMonth}
            className="bg-transparent border-none text-2xl text-[#333] cursor-pointer px-2 font-bold"
          >
            ‹
          </button>
          <h3 className="text-base font-bold text-[#333] m-0">
            {currentDate.getFullYear()}년 {monthNames[currentDate.getMonth()]}
          </h3>
          <button
            onClick={handleNextMonth}
            className="bg-transparent border-none text-2xl text-[#333] cursor-pointer px-2 font-bold"
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2">
          {weekDays.map((day) => (
            <div
              key={day}
              className="text-center text-sm text-[#999] font-bold"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">{renderCalendar()}</div>
      </div>

      {/* 타임라인 스케줄 */}
      <div className="bg-white rounded-2xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
        <h3 className="text-base font-bold text-[#333] mb-4">
          {selectedDate.getFullYear()}년 {selectedDate.getMonth() + 1}월{" "}
          {selectedDate.getDate()}일의 일정
        </h3>

        <div className="relative mb-4">
          {filteredSchedules.length > 0 ? (
            filteredSchedules.map((schedule, index) => (
              <div key={schedule.id} className="relative pl-10 mb-4">
                <div className="absolute left-3 top-2 w-3 h-3 rounded-full bg-[#333] z-[2]"></div>
                {index < filteredSchedules.length - 1 && (
                  <div className="absolute left-[17px] top-5 w-0.5 h-[calc(100%+16px)] bg-[#E0E0E0] z-[1]"></div>
                )}

                <div
                  className="cursor-pointer p-3 rounded-xl bg-[#F9F9F9] border border-[#E0E0E0] transition-all"
                  onClick={() => handleScheduleClick(schedule)}
                >
                  <div className="text-sm font-bold text-[#666] mb-2">
                    {schedule.time}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="text-base font-bold text-[#333] mb-1">
                        {schedule.title}
                      </div>
                      {schedule.description && (
                        <div className="text-sm text-[#999]">
                          {schedule.description}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10 px-5 text-[#999] text-sm">
              이 날짜에 등록된 일정이 없습니다.
            </div>
          )}
        </div>

        <button
          className="w-full py-4 bg-white border-2 border-dashed border-[#CCC] rounded-xl text-sm text-[#666] cursor-pointer flex items-center justify-center gap-2 transition-all"
          onClick={handleAddSchedule}
        >
          <span className="text-xl font-bold">+</span>
          현재 타임라인에 스케줄 추가하기
        </button>
      </div>

      <BottomNav />
    </div>
  );
};

export default CalendarPage;
