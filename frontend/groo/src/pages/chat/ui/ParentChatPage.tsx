import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Mic } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import treeBasic from "../assets/tree_basic.png";
import tree1 from "../assets/tree_1.png";
import tree2 from "../assets/tree_2.png";
import tree3 from "../assets/tree_3.png";

const ParentChatPage = () => {
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [currentTree, setCurrentTree] = useState(treeBasic);

  // 캐릭터 이미지 순환 로직
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isRecording) {
      const images = [tree3, tree2, tree1];
      let index = 0;

      // 즉시 첫 번째 이미지로 변경
      setCurrentTree(images[0]);

      interval = setInterval(() => {
        index = (index + 1) % images.length;
        setCurrentTree(images[index]);
      }, 500); // 0.5초 간격
    } else {
      setCurrentTree(treeBasic);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  const toggleRecording = () => {
    setIsRecording(!isRecording);
  };

  return (
    <div style={styles.container}>
      {/* 뒤로가기 버튼 */}
      <button
        style={styles.backButton}
        onClick={() => navigate("/main/parent")}
      >
        <ArrowLeft size={28} color="#FFFFFF" strokeWidth={3} />
      </button>

      {/* 캐릭터 이름 */}
      <h1 style={styles.title}>쑥쑥이</h1>

      {/* 캐릭터 이미지 */}
      <div style={styles.imageContainer}>
        <motion.img
          key={isRecording ? currentTree : "basic"}
          src={currentTree}
          alt="Ssukssuki"
          style={styles.image}
          initial={{ opacity: 0.8 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        />
      </div>

      {/* 인사말 */}
      <div style={styles.greetingContainer}>
        <p style={styles.greeting}>안녕하세요.</p>
        <p style={styles.greeting}>오늘은 어떤 하루였나요?</p>
      </div>

      {/* 마이크 버튼 영역 */}
      <div style={styles.micControlArea}>
        <div style={styles.rippleContainer}>
          {/* 애니메이션 물결 효과 */}
          <AnimatePresence>
            {isRecording && (
              <>
                <motion.div
                  initial={{ scale: 0.8, opacity: 0.5 }}
                  animate={{ scale: 1.8, opacity: 0 }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                  style={styles.animatedRipple}
                />
                <motion.div
                  initial={{ scale: 0.8, opacity: 0.5 }}
                  animate={{ scale: 1.4, opacity: 0 }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeOut",
                    delay: 0.6,
                  }}
                  style={styles.animatedRipple}
                />
              </>
            )}
          </AnimatePresence>

          <div style={styles.rippleOuter}>
            <div style={styles.rippleInner}>
              <button
                style={{
                  ...styles.micButton,
                  ...(isRecording ? styles.micButtonActive : {}),
                }}
                onClick={toggleRecording}
              >
                <motion.div
                  animate={isRecording ? { scale: [1, 1.2, 1] } : {}}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                  }}
                >
                  <Mic size={40} color="#FFFFFF" />
                </motion.div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: "#FFFFFF",
    height: "100vh",
    width: "100%",
    maxWidth: "450px",
    margin: "0 auto",
    position: "relative" as const,
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    padding: "60px 20px 20px 20px", // 하단 패딩 조절
    boxSizing: "border-box" as const,
    overflow: "hidden",
  },
  backButton: {
    position: "absolute" as const,
    top: "30px",
    left: "20px",
    width: "45px",
    height: "45px",
    borderRadius: "50%",
    backgroundColor: "#A5B68D",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "none",
    cursor: "pointer",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    zIndex: 10, // 다른 요소 위에 표시
  },
  title: {
    fontSize: "36px", // 크기 축소하여 이미지 공간 확보
    fontWeight: "bold",
    color: "#A5B68D",
    marginTop: "5px",
    marginBottom: "5px",
    fontFamily: "NanumSquare",
    flexShrink: 0,
  },
  imageContainer: {
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    minHeight: 0,
    padding: "10px 0",
  },
  image: {
    maxWidth: "100%",
    height: "auto",
    maxHeight: "100%", // 이미지 컨테이너가 가질 수 있는 최대 크기 사용
    objectFit: "contain" as const,
  },
  greetingContainer: {
    textAlign: "center" as const,
    marginTop: "5px",
    marginBottom: "15px", // 간격 축소
    flexShrink: 0,
  },
  greeting: {
    fontSize: "18px", // 크기 축소
    color: "#87BD94",
    margin: "1px 0",
    fontWeight: "600",
    lineHeight: "1.2",
  },
  micControlArea: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: "10px", // 바닥에서 약간만 띄움
    flexShrink: 0,
  },
  rippleContainer: {
    position: "relative" as const,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "160px",
    height: "160px",
  },
  animatedRipple: {
    position: "absolute" as const,
    width: "100px",
    height: "100px",
    borderRadius: "50%",
    backgroundColor: "#87BD94",
    zIndex: 0,
  },
  rippleOuter: {
    position: "relative" as const,
    zIndex: 1,
    width: "160px",
    height: "160px",
    borderRadius: "50%",
    backgroundColor: "rgba(135, 189, 148, 0.1)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  rippleInner: {
    width: "130px",
    height: "130px",
    borderRadius: "50%",
    backgroundColor: "rgba(135, 189, 148, 0.2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  micButton: {
    width: "100px",
    height: "100px",
    borderRadius: "50%",
    background: "radial-gradient(circle at center, #87BD94 0%, #A5B68D 100%)",
    border: "2px solid rgba(255, 255, 255, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 8px 20px rgba(135, 189, 148, 0.4)",
    transition: "all 0.3s ease",
  },
  micButtonActive: {
    background: "radial-gradient(circle at center, #FF8080 0%, #FF4D4D 100%)",
    boxShadow: "0 0 30px rgba(255, 77, 77, 0.6)",
    transform: "scale(1.1)",
  },
};

export default ParentChatPage;
