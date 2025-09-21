import { motion } from "framer-motion";
import { FcGoogle } from "react-icons/fc";
import { auth, provider } from "../services/firebase";
import { signInWithPopup } from "firebase/auth";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  async function handleGoogleLogin() {
    try {
      await signInWithPopup(auth, provider);
      navigate("/dashboard");
    } catch (err) {
      console.error("Login failed:", err);
      alert("Login failed, please try again.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-animated p-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-2xl font-semibold text-center text-gray-900"
          >
            Welcome to NextStep AI
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-2 text-sm text-center text-gray-500"
          >
            Sign in to continue to your career dashboard
          </motion.p>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleGoogleLogin}
            className="mt-6 w-full flex items-center justify-center gap-3 px-5 py-3 rounded-xl border border-gray-300 bg-white text-gray-700 font-medium shadow-sm hover:shadow-md transition"
          >
            <FcGoogle className="text-xl" />
            Sign in with Google
          </motion.button>

          <p className="mt-6 text-xs text-center text-gray-400">
            By continuing, you agree to NextStep AI’s Terms and Privacy Policy.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
