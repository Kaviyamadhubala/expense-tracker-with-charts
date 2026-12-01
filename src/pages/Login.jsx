
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Globe, Wallet, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

function Login() {
  const { user, loading, loginWithGoogle } = useAuth();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return <div className="login-loading">Loading...</div>;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleGoogleLogin = async () => {
    try {
      setError("");
      setSubmitting(true);
      await loginWithGoogle();
    } catch (err) {
      console.error("Google login error:", err);
      setError("Google sign-in failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-logo">
          <Wallet size={32} />
        </div>

        <h1>Expense Tracker</h1>

        <p className="login-subtitle">
          Manage your money. Track your expenses.
          Make smarter financial decisions.
        </p>

        <div className="login-features">
          <div>
            <ShieldCheck size={19} />
            Secure Google Authentication
          </div>
          <div>
            <Wallet size={19} />
            Smart Expense Management
          </div>
        </div>

        <button
          className="google-button"
          onClick={handleGoogleLogin}
          disabled={submitting}
        >
          <Globe size={20} />
          {submitting ? "Signing in..." : "Continue with Google"}
        </button>

        {error && <p className="login-error">{error}</p>}

        <p className="login-footer">
          Your financial information is private and secure.
        </p>

      </div>
    </div>
  );
}

export default Login;
