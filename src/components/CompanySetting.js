// client/src/CompanySettings.js
import React, { useEffect, useState } from "react";
import axios from "axios";

const CompanySettings = () => {
  const [form, setForm] = useState({
    companyName: "",
    addressLine1: "",
    addressLine2: "",
    phone: "",
    email: "",
    website: "",
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Load existing settings
  useEffect(() => {
    axios
      .get("/api/company-settings", { withCredentials: true })
      .then((res) => {
        if (res.data) {
          setForm({
            companyName: res.data.companyName || "",
            addressLine1: res.data.addressLine1 || "",
            addressLine2: res.data.addressLine2 || "",
            phone: res.data.phone || "",
            email: res.data.email || "",
            website: res.data.website || "",
          });
        }
      })
      .catch((err) => {
        console.error("Failed to load company settings", err);
      });
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      await axios.post("/api/company-settings", form, { withCredentials: true });
      setMessage("Company details saved ✅");
    } catch (err) {
      console.error(err);
      setMessage("Failed to save settings ❌");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-2">Company Settings</h1>
      <p className="mb-6">
        These details will appear in the seller section of your invoices and delivery orders.
      </p>

      <form onSubmit={handleSubmit} className="max-w-xl space-y-4 bg-white p-6 rounded shadow">
        <div>
          <label className="block text-sm font-medium mb-1">Company Name</label>
          <input
            type="text"
            name="companyName"
            value={form.companyName}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Address Line 1</label>
          <input
            type="text"
            name="addressLine1"
            value={form.addressLine1}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Address Line 2</label>
          <input
            type="text"
            name="addressLine2"
            value={form.addressLine2}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Phone</label>
          <input
            type="text"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Website</label>
          <input
            type="text"
            name="website"
            value={form.website}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>

        {message && <p className="mt-2 text-sm">{message}</p>}
      </form>
    </div>
  );
};

export default CompanySettings;
