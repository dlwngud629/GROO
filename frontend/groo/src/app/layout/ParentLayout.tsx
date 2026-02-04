import { Outlet, useLocation } from "react-router-dom";
import BottomNav from "../../widgets/BottomNav/ui/BottomNav";
import PageTransition from "./PageTransition";

const ParentLayout = () => {
  const location = useLocation();

  return (
    <div style={styles.layoutContainer}>
      <div style={styles.content}>
        <PageTransition key={location.pathname}>
          <Outlet />
        </PageTransition>
      </div>
      <BottomNav />
    </div>
  );
};

const styles = {
  layoutContainer: {
    display: "flex",
    flexDirection: "column" as const,
    minHeight: "100vh",
    width: "100%",
    backgroundColor: "#FFFFFF",
    position: "relative" as const,
  },
  content: {
    flex: 1,
    paddingBottom: "80px", // BottomNav(70px)보다 조금 더 여유를 줌
  },
};

export default ParentLayout;
