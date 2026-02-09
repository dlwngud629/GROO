import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { childApi, type ChildData } from "../../../shared/api/child";
import { memberApi } from "../../../shared/api/member";
import { useAuthStore } from "../../../entities/user/model/store";

const MAX_IMAGE_UPLOAD_SIZE = 15 * 1024 * 1024;

export const useParentMain = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();

  const [children, setChildren] = useState<ChildData[]>([]);
  const [selectedChild, setSelectedChild] = useState<ChildData | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = useCallback((msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  }, []);

  const fetchChildren = useCallback(async () => {
    try {
      const childRes = await childApi.getChildren();
      if (childRes.code === "SUCCESS") {
        setChildren(childRes.data);
        if (childRes.data.length > 0) {
          // 선택된 아이가 없을 때만 초기 선택: 가장 나이 어린(최신 birthDate) 아이를 선택
          const youngest = childRes.data.reduce((a, b) =>
            new Date(a.birthDate) > new Date(b.birthDate) ? a : b,
          );
          setSelectedChild((prev) => prev ?? youngest);
        }
      }
    } catch (error: any) {
      console.error("Failed to fetch children", error);
    }
  }, []);

  const fetchUser = useCallback(async () => {
    try {
      const memberRes = await memberApi.getMe();
      if (memberRes.code === "SUCCESS") {
        setUser(memberRes.data);
      }
    } catch (error: any) {
      console.error("Failed to fetch user", error);
      if (error.response?.status === 401) {
        showAlert("인증이 만료되었습니다. 다시 로그인해주세요.");
        setTimeout(() => navigate("/login"), 2000);
      }
    }
  }, [navigate, setUser, showAlert]);

  useEffect(() => {
    fetchChildren();
    fetchUser();
  }, [fetchChildren, fetchUser]);

  const handleChildSelect = (child: ChildData) => {
    setSelectedChild(child);
    setIsDropdownOpen(false);
    setUploadedImage(null);
  };

  const handlePhotoSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_IMAGE_UPLOAD_SIZE) {
      showAlert("이미지 용량은 15MB 이하만 업로드할 수 있어요.");
      event.target.value = "";
      return;
    }

    if (!selectedChild) {
      showAlert("자녀를 선택해주세요.");
      event.target.value = ""; // 초기화
      return;
    }

    // 1. 미리보기 즉시 적용
    const previewUrl = URL.createObjectURL(file);
    setUploadedImage(previewUrl);

    try {
      // 2. 서버 업로드
      const uploadResponse = await memberApi.uploadProfileImage(file);
      if (uploadResponse.code === "SUCCESS") {
        const newImageUrl = uploadResponse.data.url;

        // 3. 자녀 정보 업데이트
        const updateRes = await childApi.updateChild(selectedChild.childId, {
          profileImageUrl: newImageUrl,
        });

        if (updateRes.code === "SUCCESS") {
          // 4. 로컬 상태 업데이트
          const updatedChild = {
            ...selectedChild,
            profileImageUrl: newImageUrl,
          };
          setSelectedChild(updatedChild);
          setChildren((prev) =>
            prev.map((c) =>
              c.childId === selectedChild.childId ? updatedChild : c,
            ),
          );

          setUploadedImage(null);
          showAlert("사진이 저장되었습니다.");
        }
      }
    } catch (error: any) {
      setUploadedImage(null);
      if (error.response?.status === 401) {
        showAlert("인증이 만료되어 사진을 저장할 수 없습니다.");
      } else {
        showAlert("사진 업로드 중 오류가 발생했습니다.");
      }
    } finally {
      // 입력값 초기화 (중요)
      event.target.value = "";
    }
  };

  return {
    user,
    children,
    selectedChild,
    isDropdownOpen,
    setIsDropdownOpen,
    uploadedImage,
    isModalOpen,
    setIsModalOpen,
    modalMessage,
    handleChildSelect,
    handlePhotoSelect,
    showAlert,
    navigate,
  };
};
