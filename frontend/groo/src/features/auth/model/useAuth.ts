import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../../../shared/api/auth";
import { useAuthStore } from "../../../entities/user/model/store";
import { policyApi } from "../../../shared/api/policy";
import { usePolicyStore } from "../../../entities/policy/model/store";

export const useAuth = () => {
  const navigate = useNavigate();
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const setPolicies = usePolicyStore((state) => state.setPolicies);

  const [isLoading, setIsLoading] = useState(false);
  const [isSdkReady, setIsSdkReady] = useState(false);
  const isLoadingRef = useRef(false);

  // 카카오 SDK 초기화
  useEffect(() => {
    const initKakao = () => {
      if (window.Kakao) {
        if (!window.Kakao.isInitialized()) {
          const kakaoKey = import.meta.env.VITE_KAKAO_JS_KEY || "1bf83ce2814cee9290fe14cb54574371";
          window.Kakao.init(kakaoKey);
        }
        setIsSdkReady(true);
      } else {
        setTimeout(initKakao, 100);
      }
    };
    initKakao();
  }, []);

  const prefetchPolicies = useCallback(async () => {
    try {
      const res = await policyApi.getPolicies({
        page: 0,
        size: 20,
        sort: "latest",
      });
      if (res.code === "SUCCESS") {
        setPolicies(res.data.content);
      }
    } catch (error) {
      console.error("Policy prefetch failed", error);
    }
  }, [setPolicies]);

  const handleKakaoLogin = useCallback(() => {
    if (isLoading || !isSdkReady || !window.Kakao) return;

    setIsLoading(true);
    isLoadingRef.current = true;

    // 팝업이 닫혔는지 감지하는 핵심 로직
    const checkPopupClosed = () => {
      // 사용자가 다시 메인 창으로 포커스를 옮겼을 때 실행
      setTimeout(() => {
        if (isLoadingRef.current) {
          console.log("Popup likely closed by user. Resetting state.");
          setIsLoading(false);
          isLoadingRef.current = false;
        }
      }, 500); // 카카오 콜백이 처리될 시간을 위해 0.5초 대기
      window.removeEventListener("focus", checkPopupClosed);
    };

    window.addEventListener("focus", checkPopupClosed);

    try {
      window.Kakao.Auth.login({
        throughTalk: false,
        success: async (authObj: any) => {
          window.removeEventListener("focus", checkPopupClosed);
          try {
            const response = await authApi.loginWithKakao(authObj.access_token);
            if (response.code === "SUCCESS") {
              setAccessToken(response.data.accessToken);
              prefetchPolicies();
              navigate("/main/parent");
            }
          } catch (error: any) {
            if (error.response?.status === 409) {
              const { email, providerId } = error.response.data.data;
              navigate("/signup/3", {
                state: {
                  email,
                  providerId,
                  isKakao: true,
                  kakaoAccessToken: authObj.access_token,
                },
              });
            }
          } finally {
            setIsLoading(false);
            isLoadingRef.current = false;
          }
        },
        fail: (err: any) => {
          window.removeEventListener("focus", checkPopupClosed);
          setIsLoading(false);
          isLoadingRef.current = false;
          console.error("Kakao login failed", err);
        },
      });
    } catch (error) {
      window.removeEventListener("focus", checkPopupClosed);
      setIsLoading(false);
      isLoadingRef.current = false;
      console.error("Kakao login error", error);
    }
  }, [isLoading, isSdkReady, navigate, prefetchPolicies, setAccessToken]);

  const handleEmailLogin = useCallback(async (email: string, password: string) => {
    if (isLoading) return;
    setIsLoading(true);
    isLoadingRef.current = true;
    try {
      const response = await authApi.loginWithEmail(email, password);
      if (response.code === "SUCCESS") {
        setAccessToken(response.data.accessToken);
        prefetchPolicies();
        navigate("/main/parent");
      }
      return response;
    } finally {
      setIsLoading(false);
      isLoadingRef.current = false;
    }
  }, [isLoading, navigate, prefetchPolicies, setAccessToken]);

  return {
    isLoading,
    isSdkReady,
    handleKakaoLogin,
    handleEmailLogin,
  };
};
