import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { 
  ShieldCheck, 
  Sparkles, 
  Lock, 
  Mail, 
  User, 
  ArrowRight,
  Info,
  Flame,
  Users
} from "lucide-react";
import { motion } from "motion/react";

export default function Auth() {
  const { login, signup, loginAsGuest, error, clearError } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setLocalError(null);
    clearError();

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        if (!name.trim()) {
          setLocalError("Please enter your display name.");
          setSubmitting(false);
          return;
        }
        await signup(email, password, name);
      }
    } catch (err: any) {
      console.error(err);
      // If error is code not-found and we are trying to login as demo, we'll try to sign them up instead!
      if (isLogin && (email.includes("@jenkins.com") || email.includes("@vance.com") || email.includes("@forrester.com") || email.includes("@chen.com"))) {
        try {
          const demoName = email.split("@")[0].charAt(0).toUpperCase() + email.split("@")[0].slice(1);
          await signup(email, password, demoName === "Sarah" ? "Sarah Jenkins" : demoName === "Marcus" ? "Marcus Vance" : demoName === "Alan" ? "Alan Forrester" : "Robert Chen");
        } catch (signUpErr: any) {
          setLocalError(signUpErr.message || "Authentication failed.");
        }
      } else {
        setLocalError(err.message || "Failed to authenticate.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string, demoName: string) => {
    setSubmitting(true);
    setLocalError(null);
    clearError();
    setEmail(demoEmail);
    setPassword("password123");
    
    try {
      // Try logging in with the default password
      await login(demoEmail, "password123");
    } catch (err: any) {
      // If the account doesn't exist yet, auto-create it!
      try {
        await signup(demoEmail, "password123", demoName);
      } catch (signUpErr: any) {
        setLocalError(signUpErr.message || "Demo login failed.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuestLogin = async () => {
    setSubmitting(true);
    try {
      await loginAsGuest();
    } catch (err: any) {
      setLocalError(err.message || "Failed to enter as Guest.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col justify-between py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden" id="auth-container">
      {/* Background blobs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-sky-100/40 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10">
        <div className="mx-auto h-16 w-16 rounded-3xl bg-indigo-600 border border-indigo-500 flex items-center justify-center text-3xl shadow-lg shadow-indigo-600/20 mb-4 animate-bounce">
          🛡️
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight font-sans">
          CivicCare
        </h2>
        <p className="text-xs font-mono text-indigo-600 tracking-wider uppercase font-bold mt-1.5">
          Hyperlocal Problem Solver Portal
        </p>
      </div>

      {/* Card Content */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white py-8 px-4 shadow-sm border border-slate-200 rounded-3xl sm:px-10">
          
          {/* Tabs header */}
          <div className="flex bg-slate-100 border border-slate-200 rounded-2xl p-1 mb-6">
            <button
              onClick={() => { setIsLogin(true); setLocalError(null); }}
              className={`flex-1 text-xs font-sans font-medium py-2.5 rounded-xl transition-all duration-200 ${
                isLogin ? "bg-white text-indigo-600 shadow-sm border border-slate-200/50 font-bold" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsLogin(false); setLocalError(null); }}
              className={`flex-1 text-xs font-sans font-medium py-2.5 rounded-xl transition-all duration-200 ${
                !isLogin ? "bg-white text-indigo-600 shadow-sm border border-slate-200/50 font-bold" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Create Account
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Display Name for Signup */}
            {!isLogin && (
              <div>
                <label className="block text-xs font-sans font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Display Name
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Sarah Jenkins"
                    className="w-full bg-white border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-800 text-xs rounded-xl pl-10 pr-4 py-2.5 outline-none font-sans transition"
                  />
                </div>
              </div>
            )}

            {/* Email Address */}
            <div>
              <label className="block text-xs font-sans font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Email Address
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g., sarah@jenkins.com"
                  className="w-full bg-white border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-800 text-xs rounded-xl pl-10 pr-4 py-2.5 outline-none font-sans transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-sans font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Password
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-800 text-xs rounded-xl pl-10 pr-4 py-2.5 outline-none font-sans transition"
                />
              </div>
            </div>

            {/* Error alerts */}
            {(localError || error) && (
              <div className="space-y-3">
                <div className="bg-rose-50 border border-rose-100 p-3.5 rounded-2xl flex items-start gap-2.5">
                  <Flame className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span className="text-[11px] font-sans text-rose-600 leading-relaxed font-semibold">
                    {localError || error}
                  </span>
                </div>
                {((localError && localError.includes("operation-not-allowed")) || (error && error.includes("operation-not-allowed"))) && (
                  <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl text-[11px] text-slate-700 leading-relaxed font-sans space-y-1.5">
                    <p className="font-bold text-indigo-800 flex items-center gap-1">
                      💡 Enable Firebase Auth Providers
                    </p>
                    <p>
                      The Email/Password (or Anonymous) sign-in provider is disabled by default in newly provisioned Firebase projects.
                    </p>
                    <p className="font-semibold text-slate-800">
                      To enable it in your project:
                    </p>
                    <ol className="list-decimal pl-4 space-y-1 text-slate-600">
                      <li>
                        Go to your{" "}
                        <a 
                          href="https://console.firebase.google.com/project/ai-studio-799055d3-734e-4884-8580-08d6a7fad243/authentication/providers" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-indigo-600 hover:underline font-bold inline-flex items-center gap-0.5"
                        >
                          Firebase Auth Sign-In Method Console
                        </a>
                      </li>
                      <li>Click <strong>Add new provider</strong></li>
                      <li>Select <strong>Email/Password</strong>, toggle <strong>Enable</strong>, and click <strong>Save</strong></li>
                      <li>(Optional) Add another provider and select <strong>Anonymous</strong> to enable guest access!</li>
                    </ol>
                    <p className="text-[10px] text-indigo-600 italic pt-1 border-t border-indigo-100/60">
                      In the meantime, you can instantly sign in using the predefined <strong>Test Registered Citizens</strong> buttons or <strong>Enter as Anonymous Guest</strong>!
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-indigo-600 hover:bg-indigo-500 active:scale-95 disabled:bg-slate-300 text-white font-bold text-xs rounded-xl py-3 transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              {submitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  {isLogin ? "Sign In" : "Register Guardian Profile"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase font-semibold font-sans">
              <span className="bg-white px-3 text-slate-400 text-[10px] tracking-wider">Or Quick Play</span>
            </div>
          </div>

          {/* Quick Play options */}
          <div className="space-y-3">
            {/* Guest Entry */}
            <button
              onClick={handleGuestLogin}
              disabled={submitting}
              className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl py-2.5 transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Users className="w-3.5 h-3.5 text-slate-500" />
              Enter as Anonymous Guest
            </button>

            {/* Demo Accounts */}
            <div className="bg-indigo-50/20 border border-indigo-100/50 rounded-2xl p-4.5 space-y-2.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider">Test Registered Citizens</span>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                Click to log in as predefined virtual residents with prefilled history, levels, and badges:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoLogin("sarah@jenkins.com", "Sarah Jenkins")}
                  disabled={submitting}
                  className="bg-white hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-200 text-slate-700 text-[10px] font-bold rounded-xl p-2 transition text-left cursor-pointer shadow-xs flex items-center gap-1.5"
                >
                  👩‍⚕️ Sarah Jenkins (Rank 1)
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin("marcus@vance.com", "Marcus Vance")}
                  disabled={submitting}
                  className="bg-white hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-200 text-slate-700 text-[10px] font-bold rounded-xl p-2 transition text-left cursor-pointer shadow-xs flex items-center gap-1.5"
                >
                  👨‍🔧 Marcus Vance (Rank 2)
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-[10px] text-slate-400 font-sans mt-8 flex justify-center items-center gap-1.5 max-w-sm mx-auto">
        <Info className="w-3.5 h-3.5 text-slate-300" />
        <span>Your account credentials and reports are synced directly via Firebase for complete real-time persistency.</span>
      </div>
    </div>
  );
}
