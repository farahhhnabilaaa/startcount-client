// client/src/components/InviteUser.js
import React, { useState } from "react";
import axios from "axios";

const InviteUser = () => {
  const [workerEmail, setWorkerEmail] = useState("");
  const [role, setRole] = useState("accountant");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleInvite = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!workerEmail) {
      setError("Please enter worker email.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Session expired. Please log in again.");
      return;
    }

    try {
      setLoading(true);

      const res = await axios.post(
        "http://localhost:5000/api/invite",
        { email: workerEmail, role },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(
        res.data?.message ||
          "Invite email sent successfully. Ask the worker to check their inbox."
      );
      setWorkerEmail("");
      setRole("accountant");
    } catch (err) {
      console.error("Invite error:", err.response?.data || err);
      setError(
        err.response?.data?.message ||
          "Failed to send invite. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 flex justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-blue-600 text-center">
          Invite User
        </h1>

        {message && (
          <p className="mb-3 text-sm text-green-600 text-center">{message}</p>
        )}
        {error && (
          <p className="mb-3 text-sm text-red-500 text-center">{error}</p>
        )}

        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Worker Email
            </label>
            <input
              type="email"
              value={workerEmail}
              onChange={(e) => setWorkerEmail(e.target.value)}
              className="w-full border rounded p-2"
              placeholder="worker@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full border rounded p-2"
            >
              <option value="accountant">Accountant</option>
              {/* add "admin" here if you want admins to invite admins */}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Sending Invite..." : "Send Invite Email"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default InviteUser;
