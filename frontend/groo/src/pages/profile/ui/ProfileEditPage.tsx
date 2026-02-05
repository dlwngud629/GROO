import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { useAuthStore } from "../../../entities/user/model/store";
import { memberApi } from "../../../shared/api/member";
import { childApi, type ChildData } from "../../../shared/api/child";
import Modal from "../../../shared/ui/Modal/Modal";

const REGIONS = [
  "서울특별시",
  "부산광역시",
  "대구광역시",
  "인천광역시",
  "광주광역시",
  "대전광역시",
  "울산광역시",
  "세종특별자치시",
  "경기도",
  "강원특별자치도",
  "충청북도",
  "충청남도",
  "전북특별자치도",
  "전라남도",
  "경상북도",
  "경상남도",
  "제주특별자치도",
];

const ProfileEditPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser } = useAuthStore();
  const [children, setChildren] = useState<ChildData[]>([]);
  const selectedChildIdFromParent = location.state?.selectedChildId;
  const [showNicknameModal, setShowNicknameModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 모달 관련 상태
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  // 비밀번호 변경 관련
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [passwordStep, setPasswordStep] = useState<1 | 2 | 3>(1); // 1: 인증코드 발송, 2: 인증코드 입력, 3: 새 비밀번호 입력

  // 주소 변경 관련
  const [region, setRegion] = useState("");
  const [city, setCity] = useState("");
  const [isRegionDropdownOpen, setIsRegionDropdownOpen] = useState(false);

  // 모달이 열릴 때 배경 스크롤 방지
  useEffect(() => {
    if (showNicknameModal || showPasswordModal || showAddressModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showNicknameModal, showPasswordModal, showAddressModal]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 회원 정보 조회
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") {
          console.log("ProfileEditPage - User data:", memberRes.data);
          console.log(
            "ProfileEditPage - Profile Image URL:",
            memberRes.data.profileImageUrl,
          );
          setNickname(memberRes.data.nickname);
          setProfileImageUrl(memberRes.data.profileImageUrl);
          setEmail(memberRes.data.email || "");
          setRegion(memberRes.data.region || "");
          setCity(memberRes.data.city || "");
          setUser(memberRes.data); // user store에도 업데이트
        }

        // 자녀 목록 조회
        const childRes = await childApi.getChildren();
        if (childRes.code === "SUCCESS") {
          setChildren(childRes.data);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      }
    };
    fetchData();
  }, [setUser]);

  // 닉네임 수정
  const handleNicknameUpdate = async () => {
    if (!nickname.trim()) {
      showAlert("닉네임을 입력해주세요.");
      return;
    }

    try {
      const response = await memberApi.updateMe({ nickname });
      if (response.code === "SUCCESS") {
        setShowNicknameModal(false);
      }
    } catch (error) {
      console.error("Failed to update nickname:", error);
      showAlert("닉네임 수정에 실패했습니다.");
    }
  };

  // 주소 수정
  const handleAddressUpdate = async () => {
    if (!region.trim()) {
      showAlert("지역을 선택해주세요.");
      return;
    }

    try {
      const response = await memberApi.updateMe({
        region,
        city: region, // region과 동일한 값 사용
      });
      if (response.code === "SUCCESS") {
        setShowAddressModal(false);
        setIsRegionDropdownOpen(false);
        // 사용자 정보 재조회하여 저장
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") {
          setUser(memberRes.data);
        }
      }
    } catch (error) {
      console.error("Failed to update address:", error);
      showAlert("주소 수정에 실패했습니다.");
    }
  };

  // 1단계: 인증코드 발송
  const handleSendVerificationCode = async () => {
    if (!email.trim()) {
      alert("이메일을 입력해주세요.");
      return;
    }

    try {
      const response = await memberApi.requestPasswordReset(email);
      if (response.code === "SUCCESS") {
        setPasswordStep(2);
      }
    } catch (error) {
      console.error("Failed to send verification code:", error);
      alert("인증코드 발송에 실패했습니다.");
    }
  };

  // 2단계: 인증코드 검증
  const handleVerifyCode = async () => {
    if (!verificationCode.trim()) {
      alert("인증코드를 입력해주세요.");
      return;
    }

    try {
      const response = await memberApi.verifyPasswordResetCode(
        email,
        verificationCode,
      );
      if (response.code === "SUCCESS") {
        setResetToken(response.data.resetToken);
        setPasswordStep(3);
      }
    } catch (error: any) {
      console.error("Failed to verify code:", error);
      if (error.response?.data?.code === "PASSWORD_RESET_CODE_INVALID") {
        alert("유효하지 않은 인증 코드입니다.");
      } else {
        alert("인증코드 검증에 실패했습니다.");
      }
    }
  };

  // 3단계: 새 비밀번호 설정
  const handleUpdatePassword = async () => {
    if (!newPassword.trim()) {
      alert("새 비밀번호를 입력해주세요.");
      return;
    }

    if (newPassword.length < 8) {
      alert("비밀번호는 8자 이상이어야 합니다.");
      return;
    }

    try {
      // 비밀번호 재설정 시에는 resetToken을 사용
      // API 명세에 따라 updateMe 대신 별도 엔드포인트가 필요할 수 있음
      const response = await memberApi.updateMe({ password: newPassword });
      if (response.code === "SUCCESS") {
        setShowPasswordModal(false);
        setPasswordStep(1);
        setVerificationCode("");
        setNewPassword("");
        setResetToken("");
      }
    } catch (error) {
      console.error("Failed to update password:", error);
      showAlert("비밀번호 변경에 실패했습니다.");
    }
  };

  // 비밀번호 모달 닫기
  const handleClosePasswordModal = () => {
    setShowPasswordModal(false);
    setPasswordStep(1);
    setVerificationCode("");
    setNewPassword("");
    setResetToken("");
  };

  // 탈퇴하기
  const handleWithdraw = async () => {
    if (!window.confirm("정말 탈퇴하시겠습니까? 모든 데이터가 삭제됩니다.")) {
      return;
    }

    try {
      const response = await memberApi.withdraw();
      if (response.code === "SUCCESS") {
        alert("회원 탈퇴가 완료되었습니다.");
        navigate("/login");
      }
    } catch (error) {
      console.error("Failed to withdraw:", error);
      alert("회원 탈퇴에 실패했습니다.");
    }
  };

  // 프로필 사진 선택
  const handleProfileImageClick = () => {
    fileInputRef.current?.click();
  };

  // 프로필 사진 업로드
  const handleProfileImageChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 파일 크기 체크 (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("파일 크기는 5MB 이하여야 합니다.");
      return;
    }

    // 이미지 파일 체크
    if (!file.type.startsWith("image/")) {
      alert("이미지 파일만 업로드 가능합니다.");
      return;
    }

    try {
      // 서버에 파일 업로드
      const response = await memberApi.uploadProfileImage(file);
      if (response.code === "SUCCESS") {
        const newImageUrl = response.data.url;
        setProfileImageUrl(newImageUrl);

        // 서버에 프로필 이미지 URL 저장
        const updateResponse = await memberApi.updateMe({
          profileImageUrl: newImageUrl,
        });

        if (updateResponse.code === "SUCCESS") {
          // 전역 상태 업데이트
          if (user) {
            setUser({ ...user, profileImageUrl: newImageUrl });
          }

          alert("프로필 사진이 변경되었습니다.");
        } else {
          throw new Error("프로필 업데이트 실패");
        }
      }
    } catch (error) {
      console.error("Failed to upload profile image:", error);
      alert("프로필 사진 업로드에 실패했습니다.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] font-nanum max-w-[450px] mx-auto">
      {/* 모달 메시지 창 */}
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />
      {/* 닉네임 수정 모달 */}
      {showNicknameModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-5 overflow-hidden">
          <div className="bg-white rounded-2xl p-6 w-full max-w-[350px]">
            <h3 className="text-lg font-bold mb-4">닉네임을 입력해주세요.</h3>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg mb-4"
            />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowNicknameModal(false);
                  // 원래 값으로 복원
                  memberApi.getMe().then((res) => {
                    if (res.code === "SUCCESS") {
                      setNickname(res.data.nickname);
                    }
                  });
                }}
                className="flex-1 py-2 text-[#A5B68D] font-medium"
              >
                취소
              </button>
              <button
                onClick={handleNicknameUpdate}
                className="flex-1 py-2 bg-[#A5B68D] text-white rounded-lg font-medium"
              >
                Ok
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 비밀번호 수정 모달 */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-5 overflow-hidden">
          <div className="bg-white rounded-2xl p-6 w-full max-w-[350px]">
            {passwordStep === 1 && (
              <>
                <h3 className="text-lg font-bold mb-4">
                  이메일을 확인해주세요.
                </h3>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="이메일"
                  className="w-full p-3 border border-gray-300 rounded-lg mb-4"
                  disabled
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleClosePasswordModal}
                    className="flex-1 py-2 text-[#A5B68D] font-medium"
                  >
                    취소
                  </button>
                  <button
                    onClick={handleSendVerificationCode}
                    className="flex-1 py-2 bg-[#A5B68D] text-white rounded-lg font-medium"
                  >
                    인증코드 발송
                  </button>
                </div>
              </>
            )}

            {passwordStep === 2 && (
              <>
                <h3 className="text-lg font-bold mb-4">
                  인증코드를 입력해주세요.
                </h3>
                <p className="text-sm text-gray-500 mb-3">
                  {email}로 발송된 인증코드를 입력하세요.
                </p>
                <input
                  type="text"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  placeholder="인증코드 6자리"
                  maxLength={6}
                  className="w-full p-3 border border-gray-300 rounded-lg mb-4"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleClosePasswordModal}
                    className="flex-1 py-2 text-[#A5B68D] font-medium"
                  >
                    취소
                  </button>
                  <button
                    onClick={handleVerifyCode}
                    className="flex-1 py-2 bg-[#5D5FEF] text-white rounded-lg font-medium"
                  >
                    확인
                  </button>
                </div>
              </>
            )}

            {passwordStep === 3 && (
              <>
                <h3 className="text-lg font-bold mb-4">
                  새 비밀번호를 입력해주세요.
                </h3>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="새 비밀번호 (8자 이상)"
                  className="w-full p-3 border border-gray-300 rounded-lg mb-4"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleClosePasswordModal}
                    className="flex-1 py-2 text-[#A5B68D] font-medium"
                  >
                    취소
                  </button>
                  <button
                    onClick={handleUpdatePassword}
                    className="flex-1 py-2 bg-[#A5B68D] text-white rounded-lg font-medium"
                  >
                    변경
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 주소 수정 모달 */}
      {showAddressModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-5 overflow-hidden">
          <div className="bg-white rounded-2xl p-6 w-full max-w-[400px]">
            <h3 className="text-lg font-bold mb-6">주소를 선택해주세요.</h3>

            {/* 드롭다운 */}
            <div className="relative mb-6">
              <button
                onClick={() => setIsRegionDropdownOpen(!isRegionDropdownOpen)}
                className="w-full h-14 px-4 border border-gray-300 rounded-xl flex items-center justify-between text-left transition-all focus:border-[#A5B68D] outline-none"
              >
                <span
                  className={`text-base font-medium ${
                    region ? "text-gray-800" : "text-gray-400"
                  }`}
                >
                  {region || "시/도 선택"}
                </span>
                <ChevronDown
                  size={20}
                  className={`text-gray-400 transition-transform ${
                    isRegionDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* 드롭다운 메뉴 */}
              {isRegionDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-64 overflow-y-auto z-10">
                  {REGIONS.map((regionOption) => (
                    <button
                      key={regionOption}
                      onClick={() => {
                        setRegion(regionOption);
                        setIsRegionDropdownOpen(false);
                      }}
                      className={`w-full px-4 py-3 text-left text-base hover:bg-gray-50 transition-colors ${
                        region === regionOption
                          ? "bg-[#A5B68D]/10 text-[#A5B68D] font-medium"
                          : "text-gray-700"
                      }`}
                    >
                      {regionOption}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowAddressModal(false);
                  setIsRegionDropdownOpen(false);
                  // 원래 값으로 복원
                  memberApi.getMe().then((res) => {
                    if (res.code === "SUCCESS") {
                      setRegion(res.data.region || "");
                      setCity(res.data.city || "");
                    }
                  });
                }}
                className="flex-1 py-3 text-[#A5B68D] font-medium border border-gray-300 rounded-lg"
              >
                취소
              </button>
              <button
                onClick={handleAddressUpdate}
                disabled={!region}
                className={`flex-1 py-3 rounded-lg font-medium ${
                  !region
                    ? "bg-gray-200 text-gray-400"
                    : "bg-[#A5B68D] text-white"
                }`}
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 헤더 */}
      <div className="bg-white p-5 flex items-center">
        <button onClick={() => navigate(-1)} className="mr-4">
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>

      <div className="p-5">
        {/* 프로필 사진 영역 */}
        <div className="rounded-[20px] p-10 flex flex-col items-center mb-5">
          <div className="w-24 h-24 rounded-full bg-gray-300 flex items-center justify-center mb-4">
            {profileImageUrl ? (
              <img
                src={profileImageUrl}
                alt="Profile"
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#999"
                strokeWidth="2"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleProfileImageChange}
            className="hidden"
          />
          <button
            onClick={handleProfileImageClick}
            className="bg-[#A5B68D] text-white px-6 py-2 rounded-lg text-sm"
          >
            프로필 사진 수정하기
          </button>
        </div>

        {/* 개인정보 관리 */}
        <div className="bg-white rounded-2xl p-5 mb-5">
          <h2 className="text-lg font-bold mb-4">개인정보 관리</h2>
          <div className="space-y-3">
            <div
              className="flex items-center justify-between py-3 cursor-pointer"
              onClick={() => setShowNicknameModal(true)}
            >
              <span className="text-sm">닉네임 수정</span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#999"
                strokeWidth="2"
              >
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </div>
            <div
              className="flex items-center justify-between py-3 cursor-pointer"
              onClick={() => setShowPasswordModal(true)}
            >
              <span className="text-sm">비밀번호 수정</span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#999"
                strokeWidth="2"
              >
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </div>
            <div
              className="flex items-center justify-between py-3 cursor-pointer"
              onClick={() => setShowAddressModal(true)}
            >
              <span className="text-sm">주소 수정</span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#999"
                strokeWidth="2"
              >
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </div>
            <div
              className="flex items-center justify-between py-3 cursor-pointer"
              onClick={() => {
                if (children.length > 0) {
                  const childId =
                    selectedChildIdFromParent || children[0].childId;
                  navigate(`/profile/child/${childId}`);
                } else {
                  alert("등록된 아기 정보가 없습니다.");
                }
              }}
            >
              <span className="text-sm">아기 정보 수정</span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#999"
                strokeWidth="2"
              >
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </div>
            <div
              className="flex items-center justify-between py-3 cursor-pointer"
              onClick={() => navigate("/profile/child/new")}
            >
              <span className="text-sm">막내 추가</span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#999"
                strokeWidth="2"
              >
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </div>
          </div>
        </div>

        {/* 나의 커뮤니티 */}
        <div className="bg-white rounded-2xl p-5 mb-5">
          <h2 className="text-lg font-bold mb-4">나의 커뮤니티</h2>
          <div className="space-y-3">
            <div
              className="flex items-center justify-between py-3 cursor-pointer"
              onClick={() => navigate("/profile/community")}
            >
              <span className="text-sm">작성한 글</span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#999"
                strokeWidth="2"
              >
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </div>
            <div
              className="flex items-center justify-between py-3 cursor-pointer"
              onClick={() => navigate("/profile/community")}
            >
              <span className="text-sm">작성한 댓글</span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#999"
                strokeWidth="2"
              >
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </div>
          </div>
        </div>

        {/* 환경설정 */}
        <div className="bg-white rounded-2xl p-5">
          <div
            className="flex items-center justify-between py-3 cursor-pointer"
            onClick={() => navigate("/profile/settings")}
          >
            <span className="text-sm">환경설정</span>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#999"
              strokeWidth="2"
            >
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileEditPage;
