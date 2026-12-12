
import { useState } from "react";
import {
  signInWithEmailAndPassword,
  signOut,
  getIdTokenResult
} from "firebase/auth";
import { auth } from "../firebase";

export default function AdminLogin({ onBack, onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const token = await getIdTokenResult(result.user, true);

      if (token.claims.admin !== true) {
        await signOut(auth);
        throw new Error("Access denied. You are not an administrator.");
      }

      onLoginSuccess?.(result.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <button type="button" className="auth-back" onClick={onBack}>
          ← Back
        </button>

        <h1>FLEURÉ.</h1>
        <p className="auth-subtitle">Store Administration</p>

        <h2>Admin Login</h2>

        <input
          type="email"
          placeholder="Admin email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className="auth-error">{error}</p>}

        <button className="auth-submit" disabled={loading}>
          {loading ? "Please wait..." : "Admin Login"}
        </button>
      </form>
    </div>
  );
}
