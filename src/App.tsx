import { AuthProvider, useAuth } from "./context/AuthContext";
import { usePath } from "./lib/router";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Rooms from "./pages/Rooms";
import RoomDetails from "./pages/RoomDetails";
import AddRoom from "./pages/AddRoom";
import MyListings from "./pages/MyListings";
import MyBookings from "./pages/MyBookings";
import AuthPage from "./pages/AuthPage";
import NotFound from "./pages/NotFound";
import { LoadingScreen } from "./components/Loader";
import { Toaster } from "react-hot-toast";

function AppContent() {
  const currentPath = usePath();
  const { loading: authLoading } = useAuth();

  // Show full screen lock loader if we are parsing session keys on launch
  if (authLoading) {
    return <LoadingScreen />;
  }

  // Pure SPA routing logic (Reload survival guaranteed!)
  const renderPage = () => {
    if (currentPath === "/") {
      return <Home />;
    }
    if (currentPath === "/rooms") {
      return <Rooms />;
    }
    if (currentPath.startsWith("/rooms/")) {
      return <RoomDetails />;
    }
    if (currentPath === "/add-room") {
      return <AddRoom />;
    }
    if (currentPath === "/my-listings") {
      return <MyListings />;
    }
    if (currentPath === "/my-bookings") {
      return <MyBookings />;
    }
    if (currentPath === "/login" || currentPath === "/register") {
      return <AuthPage />;
    }
    return <NotFound />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 transition-colors duration-250">
      
      {/* Upper Navigation bar */}
      <Navbar />

      {/* Main Content frame */}
      <main className="flex-1">
        {renderPage()}
      </main>

      {/* Structured footer */}
      <Footer />

      {/* Toast provider container */}
      <Toaster 
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1f2937',
            color: '#fff',
            fontSize: '13px',
            borderRadius: '16px',
            padding: '12px 24px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            fontWeight: '600'
          },
          success: {
            duration: 3500,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4500,
            iconTheme: {
              primary: '#f43f5e',
              secondary: '#fff',
            },
          },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
