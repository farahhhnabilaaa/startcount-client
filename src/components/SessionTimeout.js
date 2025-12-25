import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const SessionTimeout = ({ timeout = 30 * 60 * 1000 }) => {
  const navigate = useNavigate();
  const timerRef = useRef(null);

  // ✅ Function to log out the user
  const handleLogout = () => {
    alert("Session expired. You’ve been logged out for security.");
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  // ✅ Reset the timer
  const resetTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(handleLogout, timeout);
  };

  useEffect(() => {
    // Reset timer on user activity
    const events = ["mousemove", "keydown", "click", "scroll"];
    events.forEach((event) => window.addEventListener(event, resetTimer));

    resetTimer(); // Start timer on mount

    return () => {
      events.forEach((event) =>
        window.removeEventListener(event, resetTimer)
      );
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return null;
};

export default SessionTimeout;
