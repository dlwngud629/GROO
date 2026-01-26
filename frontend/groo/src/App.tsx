// src/App.tsx
import SplashPage from "./pages/splash/ui/SplashPage";

function App() {
  return (
    // 스타일을 직접 주어 높이를 확보합니다.
    <div className="app" style={{ width: "100%", height: "100%" }}>
      <SplashPage />
    </div>
  );
}

export default App;
