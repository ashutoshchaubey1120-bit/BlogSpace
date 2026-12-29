import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import authService from "./appwrite/auth";
import { login, logout } from "./store/authSlice";
import { Footer, Header } from "./components";
import { Outlet } from "react-router-dom";

function App() {
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    let active = true;

    const checkAuthentication = async () => {
      try {
        const userData = await authService.getCurrentUser();

        if (!active) return;

        if (userData) {
          dispatch(login({ userData }));
        } else {
          dispatch(logout());
        }
      } catch (error) {
        console.error("Authentication error:", error);

        if (active) {
          dispatch(logout());
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    checkAuthentication();

    return () => {
      active = false;
    };
  }, [dispatch]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAF8] text-[#171717] px-4">
        <div className="flex items-center gap-3 mb-3">
          <span className="h-3 w-3 rounded-full bg-[#635BFF] animate-pulse" />
          <span className="text-lg font-bold tracking-tight">BlogSpace</span>
        </div>
        <p className="text-sm text-[#737373]">Preparing your reading space...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#171717]">
      <Header />

      <main className="flex-1 w-full">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default App;
