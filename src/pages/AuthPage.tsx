import { useState, useEffect, FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { navigate, usePath } from "../lib/router";
import { GraduationCap, Lock, Mail, User, Image as ImageIcon, Chrome, ShieldAlert, Check, X } from "lucide-react";
import toast from "react-hot-toast";

export default function AuthPage() {
  const { login, registerUser, googleLogin, user } = useAuth();
  const currentPath = usePath();

  // Handle route matching (/login vs /register)
  const isRegisterParam = currentPath === "/register";
  const [isRegister, setIsRegister] = useState(isRegisterParam);

  useEffect(() => {
    setIsRegister(currentPath === "/register");
  }, [currentPath]);

  // Dynamic Browser titles
  useEffect(() => {
    document.title = isRegister ? "StudyNook – Join Student Platform" : "StudyNook – Student Login Access";
  }, [isRegister]);

  // Session survival redirect
  useEffect(() => {
    if (user) {
      // If the user is logged in, do not let them linger on registration lists
      navigate("/");
    }
  }, [user]);

  // Input States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Live password validation
  const hasMinLen = password.length >= 6;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const isPasswordValid = hasMinLen && hasUpper && hasLower;

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (isRegister) {
      // Perform strict validation
      if (!name || !email || !password) {
        toast.error("Please fill in all mandatory input fields.");
        return;
      }
      if (!isPasswordValid) {
        toast.error("Please ensure your password complies with the database complexity checklist.");
        return;
      }

      setSubmitting(true);
      const success = await registerUser(name, email, password, photoURL);
      setSubmitting(false);
      
      if (success) {
        // Switch view to login so they can type credentials
        setIsRegister(false);
        navigate("/login");
        setName("");
        setPhotoURL("");
      }
    } else {
      if (!email || !password) {
        toast.error("Email and password credentials are required.");
        return;
      }

      setSubmitting(true);
      const success = await login(email, password);
      setSubmitting(false);

      if (success) {
        navigate("/");
      }
    }
  };

  // Google Sign-In direct login mock callback
  const handleGoogleLogin = async () => {
    try {
      setSubmitting(true);
      // Give realistic random Google mock developer values
      const googleDevMail = "Infosumon77@gmail.com";
      const googleDevName = "Guest Researcher";
      const googleDevPhoto = `https://api.dicebear.com/7.x/adventurer/svg?seed=GuestResearch`;
      
      await googleLogin(googleDevName, googleDevMail, googleDevPhoto);
      navigate("/");
    } catch (err) {
      toast.error("Google authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTabChange = (toRegister: boolean) => {
    setIsRegister(toRegister);
    navigate(toRegister ? "/register" : "/login");
  };

  return (
    <div className="max-w-md mx-auto my-14 px-4 sm:px-6 animate-in fade-in duration-200" id="auth-cabinet-box">
      <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-3xl p-6 sm:p-10 shadow-lg space-y-8">
        
        {/* Core Header Brand Logo */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 dark:bg-emerald-500 flex items-center justify-center text-white font-bold text-xl shadow-md">
            <GraduationCap className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              {isRegister ? "Join StudyNook" : "Welcome Back"}
            </h2>
            <p className="text-xs text-gray-450 dark:text-zinc-500">
              {isRegister ? "List workspaces and book quiet library niches instantly." : "Access study logs and complete custom schedules."}
            </p>
          </div>
        </div>

        {/* Auth Mode Tabs toggle controls */}
        <div className="grid grid-cols-2 p-1.5 bg-gray-50 dark:bg-zinc-950 rounded-2xl border border-gray-100 dark:border-zinc-850">
          <button
            onClick={() => handleTabChange(false)}
            className={`py-2 cursor-pointer text-xs font-bold rounded-xl transition ${
              !isRegister
                ? "bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                : "text-gray-500 hover:text-gray-800 dark:hover:text-zinc-200"
            }`}
          >
            Student Log In
          </button>
          <button
            onClick={() => handleTabChange(true)}
            className={`py-2 cursor-pointer text-xs font-bold rounded-xl transition ${
              isRegister
                ? "bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                : "text-gray-500 hover:text-gray-800 dark:hover:text-zinc-200"
                }`}
          >
            Register Student
          </button>
        </div>

        {/* Form Container */}
        <form onSubmit={handleAuthSubmit} className="space-y-4 text-xs sm:text-sm">
          
          {/* Name Field (Register ONLY) */}
          {isRegister && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase font-mono">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Abdullah Sani"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-zinc-950 text-gray-950 dark:text-zinc-100 border border-gray-150 dark:border-zinc-800 rounded-xl outline-none focus:border-emerald-500 text-xs sm:text-sm font-semibold"
                />
              </div>
            </div>
          )}

          {/* Email field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase font-mono">Campus Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
              <input
                type="email"
                required
                placeholder="e.g. student@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-zinc-950 text-gray-950 dark:text-zinc-100 border border-gray-150 dark:border-zinc-800 rounded-xl outline-none focus:border-emerald-500 text-xs sm:text-sm font-semibold"
              />
            </div>
          </div>

          {/* Photo URL field (Register ONLY) */}
          {isRegister && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 flex justify-between uppercase font-mono">
                <span>Avatar URL (Optional)</span>
              </label>
              <div className="relative">
                <ImageIcon className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                <input
                  type="url"
                  placeholder="e.g. URL to graphic / square picture"
                  value={photoURL}
                  onChange={(e) => setPhotoURL(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-zinc-950 text-gray-950 dark:text-zinc-100 border border-gray-150 dark:border-zinc-800 rounded-xl outline-none focus:border-emerald-500 text-xs sm:text-sm font-semibold"
                />
              </div>
            </div>
          )}

          {/* Password field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase font-mono">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
              <input
                type="password"
                required
                placeholder="Secure alphanumeric password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-zinc-950 text-gray-950 dark:text-zinc-100 border border-gray-150 dark:border-zinc-800 rounded-xl outline-none focus:border-emerald-500 text-xs sm:text-sm font-semibold"
              />
            </div>

            {/* Live validation feedback widget row */}
            {isRegister && password && (
              <div className="bg-gray-50 dark:bg-zinc-950 p-3.5 rounded-xl border border-gray-100 dark:border-zinc-850 space-y-2 mt-2 animate-in slide-in-from-top-1">
                <p className="text-[10px] font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider font-mono">Password Security Check</p>
                <div className="grid grid-cols-1 gap-1 text-[11px] font-semibold">
                  <div className="flex items-center gap-1.5">
                    {hasMinLen ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <X className="w-3.5 h-3.5 text-rose-500" />}
                    <span className={hasMinLen ? "text-emerald-600" : "text-gray-400"}>Minimum 6 characters</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {hasUpper ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <X className="w-3.5 h-3.5 text-rose-500" />}
                    <span className={hasUpper ? "text-emerald-600" : "text-gray-400"}>At least 1 uppercase letter</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {hasLower ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <X className="w-3.5 h-3.5 text-rose-500" />}
                    <span className={hasLower ? "text-emerald-600" : "text-gray-400"}>At least 1 lowercase letter</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer py-3.5 mt-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-100 dark:disabled:bg-zinc-800 text-white font-bold rounded-2xl transition shadow-md"
          >
            {submitting ? "Processing..." : isRegister ? "Create Free Account" : "Access Account"}
          </button>
        </form>

        {/* Divider tag */}
        <div className="relative flex items-center justify-center py-1">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-100 dark:border-zinc-800"></div>
          </div>
          <span className="relative bg-white dark:bg-zinc-900 px-3 text-[10px] font-bold tracking-widest text-gray-400 uppercase font-mono">or continue with</span>
        </div>

        {/* Google sign-in custom button */}
        <button
          onClick={handleGoogleLogin}
          disabled={submitting}
          className="w-full cursor-pointer py-3 border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-zinc-300 rounded-2xl hover:bg-gray-50 dark:hover:bg-zinc-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition"
        >
          <Chrome className="w-4 h-4 text-emerald-555 shrink-0" />
          <span>Continue with Google</span>
        </button>

        {/* Footnote Link */}
        <p className="text-center text-xs text-gray-500">
          {isRegister ? (
            <>
              Already have an account?{" "}
              <button onClick={() => handleTabChange(false)} className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer">
                Student Log In
              </button>
            </>
          ) : (
            <>
              Don't have an account?{" "}
              <button onClick={() => handleTabChange(true)} className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer">
                Register Student
              </button>
            </>
          )}
        </p>

      </div>
    </div>
  );
}
