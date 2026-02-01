import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { childApi, type ChildDetail } from "../../../shared/api/child";

const ChildEditPage = () => {
  const navigate = useNavigate();
  const { childId } = useParams<{ childId: string }>();
  const location = useLocation();
  const [childName, setChildName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState<"M" | "F">("M");

  useEffect(() => {
    const fetchChildInfo = async () => {
      // 'new'는 새 아기 등록 모드이므로 기존 데이터를 불러오지 않음
      if (!childId || childId === "new") return;

      try {
        const response = await childApi.getChild(Number(childId));
        if (response.code === "SUCCESS") {
          setChildName(response.data.nickname);
          setBirthDate(response.data.birthDate);
          setGender(response.data.gender);
        }
      } catch (error) {
        console.error("Failed to fetch child info:", error);
      }
    };
    fetchChildInfo();
  }, [childId]);

  const handleSave = async () => {
    if (!childName.trim()) {
      alert("아기 이름을 입력해주세요.");
      return;
    }

    if (!birthDate) {
      alert("생일을 선택해주세요.");
      return;
    }

    try {
      let response;

      // 'new'는 새 아기 등록, 그 외는 수정
      if (childId === "new") {
        response = await childApi.createChild({
          nickname: childName,
          birthDate,
          gender,
        });
      } else {
        response = await childApi.updateChild(Number(childId), {
          nickname: childName,
          birthDate,
          gender,
        });
      }

      if (response.code === "SUCCESS") {
        alert(
          childId === "new"
            ? "아기가 등록되었습니다."
            : "아기 정보가 수정되었습니다.",
        );

        // 로그인 후 오면 메인 페이지로, 아니면 이전 페이지로
        if (location.state?.from === "login") {
          navigate("/main/parent");
        } else {
          navigate(-1);
        }
      }
    } catch (error) {
      console.error("Failed to save child:", error);
      alert(
        childId === "new"
          ? "아기 등록에 실패했습니다."
          : "아기 정보 수정에 실패했습니다.",
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] font-nanum max-w-[450px] mx-auto">
      {/* 헤더 */}
      <div className="bg-white p-5 flex items-center justify-between">
        <div className="flex items-center flex-1">
          <button onClick={() => navigate(-1)} className="mr-4 text-[#A5B68D]">
            취소
          </button>
          <h1 className="text-lg font-bold flex-1 text-center">아기 정보</h1>
        </div>
        <button onClick={handleSave} className="text-[#A5B68D] font-medium">
          완료
        </button>
      </div>

      <div className="p-5">
        {/* 아기 이름 */}
        <div className="mb-6">
          <label className="block text-sm text-gray-600 mb-2">아기 이름</label>
          <input
            type="text"
            value={childName}
            onChange={(e) => setChildName(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg bg-white"
            placeholder="아기 이름을 입력하세요"
          />
        </div>

        {/* 생일 */}
        <div className="mb-6">
          <label className="block text-sm text-gray-600 mb-2">생일</label>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg bg-white"
            placeholder="YYYY.MM.DD"
          />
        </div>

        {/* 성별 */}
        <div className="mb-6">
          <label className="block text-sm text-gray-600 mb-2">성별</label>
          <div className="flex gap-3">
            <button
              onClick={() => setGender("M")}
              className={`flex-1 py-3 rounded-lg border-2 transition-colors ${
                gender === "M"
                  ? "border-[#A5B68D] bg-[#A5B68D]/10"
                  : "border-gray-300"
              }`}
            >
              남자
            </button>
            <button
              onClick={() => setGender("F")}
              className={`flex-1 py-3 rounded-lg border-2 transition-colors ${
                gender === "F"
                  ? "border-[#A5B68D] bg-[#A5B68D]/10"
                  : "border-gray-300"
              }`}
            >
              여자
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChildEditPage;
