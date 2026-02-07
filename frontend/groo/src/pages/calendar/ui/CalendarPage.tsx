import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Plus, Trash2, Edit2, Calendar as CalendarIcon, X } from "lucide-react";
import { eventApi, type Event } from "../../../shared/api/event";
import { useAuthStore } from "../../../entities/user/model/store";
import Modal from "../../../shared/ui/Modal/Modal";
import Button from "../../../shared/ui/Button/Button";
import Input from "../../../shared/ui/Input/Input";

interface Schedule extends Event {
  id: number;
  date: string;
  title: string;
}

const CalendarPage = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const initialDate = useMemo(() => {
    const dateParam = searchParams.get("date");
    if (dateParam) {
      const parsed = new Date(dateParam);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  }, [searchParams]);

  const [currentDate, setCurrentDate] = useState(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [addTitle, setAddTitle] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [pendingDeleteEventId, setPendingDeleteEventId] = useState<number | null>(null);

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    setSearchParams({ date: `${year}-${month}-${day}` });
  };

  const showAlert = (message: string) => {
    setModalMessage(message);
    setIsModalOpen(true);
  };

  const openDeleteConfirm = (eventId: number) => {
    if (isActionLoading) return;
    setSelectedSchedule(null);
    setPendingDeleteEventId(eventId);
    setIsDeleteConfirmOpen(true);
  };

  const closeDeleteConfirm = () => {
    if (isActionLoading) return;
    setIsDeleteConfirmOpen(false);
    setPendingDeleteEventId(null);
  };

  const fetchEvents = useCallback(async () => {
    if (!user?.memberId) return;
    try {
      const year = currentDate.getFullYear();
      const month = String(currentDate.getMonth() + 1).padStart(2, "0");
      const monthParam = `${year}-${month}`;
      const response = await eventApi.getEvents(user.memberId, monthParam);

      if (response.code === "SUCCESS" && response.data.items) {
        const convertedSchedules: Schedule[] = response.data.items.map((event) => ({
          id: event.eventId,
          date: event.eventDate,
          title: event.eventText,
          memberId: event.memberId,
          eventId: event.eventId,
          eventDate: event.eventDate,
          eventText: event.eventText,
        }));
        setSchedules(convertedSchedules);
      }
    } catch (error) {
      console.error("Failed to fetch events:", error);
    }
  }, [user?.memberId, currentDate]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filteredSchedules = schedules.filter((schedule) => {
    const scheduleDate = new Date(schedule.date);
    return (
      scheduleDate.getFullYear() === selectedDate.getFullYear() &&
      scheduleDate.getMonth() === selectedDate.getMonth() &&
      scheduleDate.getDate() === selectedDate.getDate()
    );
  });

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

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="aspect-square"></div>);
    }

    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
      const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
      const isSelected = day === selectedDate.getDate() && month === selectedDate.getMonth() && year === selectedDate.getFullYear();
      const hasSchedule = hasScheduleOnDate(year, month, day);

      days.push(
        <div
          key={day}
          className={`aspect-square flex flex-col items-center justify-center text-sm cursor-pointer rounded-2xl transition-all relative gap-0.5 font-black ${
            isToday ? "bg-[#E6F5EB] text-[#A3C68C]" : "text-[#5D564E]"
          } ${isSelected ? "!bg-[#A3C68C] !text-white shadow-md scale-105" : "hover:bg-gray-50"}`}
          onClick={() => handleDateSelect(new Date(year, month, day))}
        >
          <span>{day}</span>
          {hasSchedule && (
            <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? "bg-white" : "bg-[#F4A261]"}`}></div>
          )}
        </div>
      );
    }
    return days;
  };

  const handleSaveAdd = async () => {
    if (!addTitle.trim() || isActionLoading || !user?.memberId) return;
    setIsActionLoading(true);
    try {
      await eventApi.createEvent(user.memberId, {
        eventDate: formatDate(selectedDate),
        eventText: addTitle.trim(),
      });
      setShowAddModal(false);
      setAddTitle("");
      await fetchEvents();
    } catch (error) {
      showAlert("일정 등록에 실패했습니다.");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editTitle.trim() || isActionLoading || !editingSchedule?.eventId) return;
    setIsActionLoading(true);
    try {
      await eventApi.updateEvent(editingSchedule.eventId, {
        eventDate: editingSchedule.date,
        eventText: editTitle.trim(),
      });
      setShowEditModal(false);
      setEditingSchedule(null);
      setEditTitle("");
      await fetchEvents();
    } catch (error) {
      showAlert("일정 수정에 실패했습니다.");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (isActionLoading || !pendingDeleteEventId) return;
    setIsActionLoading(true);
    try {
      await eventApi.deleteEvent(pendingDeleteEventId);
      setSelectedSchedule(null);
      setSchedules((prev) => prev.filter((s) => s.eventId !== pendingDeleteEventId));
      setTimeout(() => { fetchEvents(); }, 300);
    } catch (error) {
      showAlert("일정 삭제에 실패했습니다.");
    } finally {
      setIsActionLoading(false);
      setIsDeleteConfirmOpen(false);
      setPendingDeleteEventId(null);
    }
  };

  const monthNames = ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"];
  const weekDays = ["일", "월", "화", "수", "목", "금", "토"];

  return (
    <div className="bg-[#F9F5F0] min-h-screen font-nanum pb-[100px] w-full max-w-[450px] mx-auto flex flex-col relative">
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />
      <Modal
        isOpen={isDeleteConfirmOpen}
        title="삭제 확인"
        message="일정을 삭제하시겠습니까?"
        onClose={closeDeleteConfirm}
        showCancel
        cancelText="취소"
        confirmText="삭제"
        confirmVariant="danger"
        onConfirm={handleDelete}
        isConfirmLoading={isActionLoading}
      />

      <header className="p-5 bg-white/50 backdrop-blur-md h-[60px] flex items-center shrink-0 border-b border-[#EADFC8]/30 sticky top-0 z-50">
        <div className="w-10" />
        <img src="/Logo_groo.png" alt="Groo" className="h-7 absolute left-1/2 -translate-x-1/2 opacity-80" />
        <div className="w-10" />
      </header>

      <div className="flex-1 px-6 py-8 animate-in fade-in duration-700">
        <section className="bg-white rounded-[40px] p-8 shadow-sm mb-10 border border-white relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-[#A3C68C]/10 rounded-full" />
          
          <div className="flex items-center justify-between mb-10">
            <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-full hover:bg-white transition-colors active:scale-90">
              <ChevronLeft size={20} className="text-[#8B7E74]" strokeWidth={3} />
            </button>
            <h3 className="text-xl font-black text-[#5D564E] tracking-tight">
              {currentDate.getFullYear()}년 {monthNames[currentDate.getMonth()]}
            </h3>
            <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-full hover:bg-white transition-colors active:scale-90">
              <ChevronRight size={20} className="text-[#8B7E74]" strokeWidth={3} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2 mb-6">
            {weekDays.map((day) => (
              <div key={day} className={`text-center text-[11px] font-black uppercase tracking-widest ${day === '일' ? 'text-red-300' : 'text-[#8B7E74] opacity-60'}`}>
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">{renderCalendar()}</div>
        </section>

        <section className="animate-in slide-in-from-bottom-4 duration-500 fill-mode-backwards" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center justify-between mb-5 px-3">
            <h3 className="text-[15px] font-black text-[#5D564E] flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#E6F5EB] flex items-center justify-center text-[#A3C68C]">
                <CalendarIcon size={18} strokeWidth={2.5} />
              </div>
              {selectedDate.getMonth() + 1}월 {selectedDate.getDate()}일 기록
            </h3>
            <button onClick={() => setShowAddModal(true)} className="px-4 py-1.5 rounded-full bg-white text-[11px] font-black text-[#A3C68C] shadow-sm border border-[#E6F5EB] hover:bg-[#A3C68C] hover:text-white transition-all active:scale-95">
              + 일정 쓰기
            </button>
          </div>

          <div className="space-y-4">
            {filteredSchedules.length > 0 ? (
              filteredSchedules.map((schedule, index) => (
                <div key={schedule.id} className="group flex items-center justify-between p-6 bg-white rounded-[32px] shadow-sm border border-white hover:shadow-md transition-all cursor-pointer active:scale-[0.98] animate-in fade-in slide-in-from-right-4 duration-300" style={{ animationDelay: `${index * 50}ms` }} onClick={() => setSelectedSchedule(schedule)}>
                  <div className="flex items-center gap-5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#A3C68C] shadow-[0_0_10px_rgba(163,198,140,0.4)]" />
                    <span className="text-[15px] font-black text-gray-700 leading-tight">{schedule.title}</span>
                  </div>
                  <div className="w-9 h-9 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-[#A3C68C]/10 group-hover:text-[#A3C68C] transition-all">
                    <ChevronRight size={20} strokeWidth={3} />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 bg-white/40 rounded-[40px] border-2 border-dashed border-white flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-white/60 flex items-center justify-center text-[#EADFC8]"><Plus size={24} strokeWidth={1.5} /></div>
                <p className="text-[13px] text-[#8B7E74] font-bold">아직 기록이 없어요</p>
              </div>
            )}
          </div>
        </section>
      </div>

      {selectedSchedule && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[1100] p-6 animate-in fade-in duration-200 backdrop-blur-sm" onClick={() => setSelectedSchedule(null)}>
          <div className="bg-white w-full max-w-[340px] rounded-[40px] p-8 shadow-2xl animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="text-center mb-8">
              <span className="text-[10px] font-black text-[#A3C68C] uppercase tracking-widest mb-2 block">{selectedSchedule.date}</span>
              <h3 className="text-xl font-black text-[#5D564E] leading-tight break-all">{selectedSchedule.title}</h3>
            </div>
            <div className="flex flex-col gap-3">
              <Button variant="outline" size="full" onClick={() => { setEditingSchedule(selectedSchedule); setEditTitle(selectedSchedule.title); setShowEditModal(true); setSelectedSchedule(null); }} leftIcon={<Edit2 size={18}/>}>수정하기</Button>
              <Button
                variant="primary"
                size="full"
                className="bg-[#FFF0E3] !text-[#8B5A34] hover:bg-[#FFE4D6] shadow-none border border-[#F7D7BE]"
                onClick={() => openDeleteConfirm(selectedSchedule.eventId)}
                leftIcon={<Trash2 size={18} />}
                isLoading={isActionLoading}
              >
                삭제하기
              </Button>
              <button onClick={() => setSelectedSchedule(null)} className="mt-2 text-sm font-bold text-[#8B7E74] hover:text-[#5D564E] transition-colors">닫기</button>
            </div>
          </div>
        </div>
      )}

      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[1100] p-6 animate-in fade-in duration-200 backdrop-blur-sm">
          <div className="bg-white rounded-[40px] p-8 w-full max-w-[340px] shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black text-[#5D564E] mb-8 text-center">{showAddModal ? "새로운 일정" : "일정 수정"}</h3>
            <Input placeholder="무엇을 기록할까요?" value={showAddModal ? addTitle : editTitle} onChange={(e) => showAddModal ? setAddTitle(e.target.value) : setEditTitle(e.target.value)} disabled={isActionLoading} autoFocus className="text-center" />
            <div className="flex gap-2 mt-10">
              <Button variant="ghost" size="full" onClick={() => showAddModal ? setShowAddModal(false) : setShowEditModal(false)} disabled={isActionLoading}>취소</Button>
              <Button variant="primary" size="full" onClick={showAddModal ? handleSaveAdd : handleSaveEdit} isLoading={isActionLoading}>저장</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarPage;
