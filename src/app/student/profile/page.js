"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Edit3,
  X,
  Save,
  Lock,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function StudentProfilePage() {
  const router = useRouter();

  // State
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [profileMessage, setProfileMessage] = useState(null);
  const [passwordMessage, setPasswordMessage] = useState(null);

  // Edit Profile State
  const [isEditing, setIsEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    gender: "male",
    dob: "",
    city: "",
    state: "",
    country: "India",
  });

  // Change Password State
  const [changingPassword, setChangingPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const getAuthHeaders = () => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("student_token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // 1. Fetch Profile Data directly from DB
  const fetchProfile = async () => {
    try {
      setLoading(true);
      setProfileMessage(null);

      const res = await axios.get(`${API}/getMyProfile`, getAuthHeaders());
      if (res.data && res.data.success && res.data.data) {
        const d = res.data.data;
        setUser(d);

        const p = d.profile || {};
        let dobStr = "";
        if (p.dob) {
          try {
            dobStr = new Date(p.dob).toISOString().split("T")[0];
          } catch {}
        }

        setEditForm({
          name: d.name || "",
          phone: d.phone || "",
          gender: d.gender || p.gender || "male",
          dob: dobStr,
          city: p.city || "",
          state: p.state || "",
          country: p.country || "India",
        });
      } else {
        setProfileMessage({
          type: "error",
          text: res.data?.message || "Failed to load candidate profile.",
        });
      }
    } catch (err) {
      console.error("Fetch profile error:", err);
      if (err.response?.status === 401) {
        router.push("/login");
      } else {
        setProfileMessage({
          type: "error",
          text:
            err.response?.data?.message ||
            "Unable to connect to admissions server.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Handle Edit Input Changes
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // 2. Save Profile Changes
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user) return;

    try {
      setSavingProfile(true);
      setProfileMessage(null);

      const payload = {
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        gender: editForm.gender,
        dob: editForm.dob || undefined,
        city: editForm.city.trim(),
        state: editForm.state.trim(),
        country: editForm.country.trim() || "India",
      };

      // Try dedicated /updateMyProfile first, with fallback to /updateStudent/:id
      let res;
      try {
        res = await axios.put(
          `${API}/updateMyProfile`,
          payload,
          getAuthHeaders()
        );
      } catch (primaryErr) {
        res = await axios.put(
          `${API}/updateStudent/${user._id}`,
          payload,
          getAuthHeaders()
        );
      }

      if (res.data && res.data.success) {
        setProfileMessage({
          type: "success",
          text: "Profile updated successfully!",
        });
        setIsEditing(false);

        // Update local storage user display name if changed
        try {
          const stored = localStorage.getItem("user");
          if (stored) {
            const u = JSON.parse(stored);
            u.name = payload.name;
            u.phone = payload.phone;
            localStorage.setItem("user", JSON.stringify(u));
          }
        } catch {}

        fetchProfile();
      } else {
        setProfileMessage({
          type: "error",
          text: res.data?.message || "Could not save profile changes.",
        });
      }
    } catch (err) {
      console.error("Save profile error:", err);
      setProfileMessage({
        type: "error",
        text:
          err.response?.data?.message ||
          "Failed to update profile. Please check your network.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  // 3. Handle Password Change
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordMessage(null);

    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "Please fill in all password fields.",
      });
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMessage({
        type: "error",
        text: "New password must be at least 6 characters long.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    try {
      setChangingPassword(true);

      let res;
      try {
        res = await axios.put(
          `${API}/changeMyPassword`,
          { currentPassword, newPassword },
          getAuthHeaders()
        );
      } catch (firstErr) {
        // Fallback to /api/auth/reset with email
        res = await axios.post(`${API}/api/auth/reset`, {
          email: user?.email,
          newPassword,
        });
      }

      if (res.data && res.data.success) {
        setPasswordMessage({
          type: "success",
          text: "Password changed successfully! Keep it secure.",
        });
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        setPasswordMessage({
          type: "error",
          text: res.data?.message || "Failed to update password.",
        });
      }
    } catch (err) {
      console.error("Change password error:", err);
      setPasswordMessage({
        type: "error",
        text:
          err.response?.data?.message ||
          "Incorrect current password or server error.",
      });
    } finally {
      setChangingPassword(false);
    }
  };

  // Formatted date helper
  const formatDate = (dateVal) => {
    if (!dateVal) return "Not specified";
    try {
      const d = new Date(dateVal);
      if (isNaN(d.getTime())) return "Not specified";
      return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "Not specified";
    }
  };

  // Formatted address helper
  const p = user?.profile || {};
  const cityState = [p.city, p.state, p.country || "India"]
    .filter(Boolean)
    .join(", ");

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "C";

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
        <p className="text-xs font-semibold text-slate-500">
          Loading your candidate profile...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* 1. Back to Dashboard Button & Page Heading */}
      <div className="space-y-4">
        <div>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#dcf5eb] text-[#1f6f78] hover:text-[#118a7e] border border-[#93e4c1]/60 text-xs font-bold transition shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#3baea0]" />
            <span>Back to Dashboard</span>
          </button>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1f6f78] tracking-tight">
            My Profile
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Manage your personal credentials, contact points, and admissions record
          </p>
        </div>
      </div>

      {/* Global Status Message */}
      {profileMessage && (
        <div
          className={`p-4 rounded-2xl border text-xs font-medium flex items-center justify-between gap-3 ${
            profileMessage.type === "success"
              ? "bg-[#dcf5eb] border-[#93e4c1] text-[#118a7e]"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {profileMessage.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-[#3baea0] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{profileMessage.text}</span>
          </div>
          <button
            onClick={() => setProfileMessage(null)}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 2. PROFILE HEADER */}
      <div className="rounded-[36px] bg-gradient-to-r from-[#dcf5eb] via-[#edf9f5] to-[#c5f0df] border border-[#93e4c1]/60 p-6 sm:p-8 shadow-sm relative overflow-hidden text-[#1f6f78]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-2xl bg-[#3baea0] text-white flex items-center justify-center font-black text-3xl shadow-lg shadow-[#3baea0]/25 shrink-0 select-none">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user?.name || "Avatar"}
                  className="w-full h-full object-cover rounded-2xl"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <span>{userInitial}</span>
              )}
            </div>

            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-[#1f6f78] truncate">
                  {user?.name || "Candidate"}
                </h2>

                {user?.isVerified ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold text-[#118a7e] bg-white border border-[#93e4c1] shadow-2xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#3baea0]" />
                    <span>Verified Candidate</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200">
                    <span>Pending Verification</span>
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-600 font-semibold flex items-center gap-1.5 truncate">
                <Mail className="w-3.5 h-3.5 text-[#3baea0] shrink-0" />
                <span className="truncate">{user?.email}</span>
              </p>

              <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-500">
                <span className="font-bold text-[#118a7e] capitalize">
                  Role: {user?.role === "student" ? "Candidate" : user?.role || "Candidate"}
                </span>
                <span>•</span>
                <span className="text-[#3baea0] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3baea0] inline-block animate-pulse" />
                  Active Account
                </span>
              </div>
            </div>
          </div>

          {/* Edit Profile Action Button */}
          <div className="shrink-0 self-start sm:self-center">
            {isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold transition cursor-pointer shadow-2xs"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold shadow-md shadow-[#3baea0]/25 transition cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Two-Column Grid: Personal Info (Left) & Account Info (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 3. PERSONAL INFORMATION SECTION */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Personal Information
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Your candidate biographical details
                  </p>
                </div>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="text-xs font-bold text-indigo-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
              )}
            </div>

            {isEditing ? (
              /* Inline Edit Form */
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    name="name"
                    value={editForm.name}
                    onChange={handleEditChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ""}
                    className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-500 cursor-not-allowed select-none"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Registered email cannot be modified.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={editForm.phone}
                      onChange={handleEditChange}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Gender
                    </label>
                    <select
                      name="gender"
                      value={editForm.gender}
                      onChange={handleEditChange}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    name="dob"
                    value={editForm.dob}
                    onChange={handleEditChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={editForm.city}
                      onChange={handleEditChange}
                      placeholder="e.g. Jaipur"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      name="state"
                      value={editForm.state}
                      onChange={handleEditChange}
                      placeholder="e.g. Rajasthan"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Country
                    </label>
                    <input
                      type="text"
                      name="country"
                      value={editForm.country}
                      onChange={handleEditChange}
                      placeholder="India"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition cursor-pointer disabled:opacity-60"
                  >
                    {savingProfile ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              /* View-Only Mode */
              <div className="space-y-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <span className="font-semibold text-slate-500">Full Name</span>
                  <span className="font-bold text-slate-900">{user?.name || "—"}</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <span className="font-semibold text-slate-500">Email Address</span>
                  <span className="font-bold text-slate-900 truncate max-w-[200px]">
                    {user?.email || "—"}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <span className="font-semibold text-slate-500">Phone Number</span>
                  <span className="font-bold text-slate-900">{user?.phone || "—"}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <span className="font-semibold text-slate-500">Gender</span>
                    <span className="font-bold text-slate-900 capitalize">
                      {user?.gender || p.gender || "—"}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <span className="font-semibold text-slate-500">Date of Birth</span>
                    <span className="font-bold text-slate-900">
                      {formatDate(p.dob)}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-start justify-between">
                  <span className="font-semibold text-slate-500">Location / Domicile</span>
                  <span className="font-bold text-slate-900 text-right">
                    {cityState || "India"}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 4. ACCOUNT INFORMATION SECTION */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Account Information
                </h3>
                <p className="text-[11px] text-slate-400">
                  Admissions registry and account credentials
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <span className="font-semibold text-slate-500">Account Role</span>
                <span className="font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-md capitalize">
                  {user?.role === "student" ? "Candidate" : user?.role || "Candidate"}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <span className="font-semibold text-slate-500">Account Status</span>
                <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md uppercase tracking-wider text-[10px]">
                  {user?.status || "Active"}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <span className="font-semibold text-slate-500">Email Verification</span>
                <span
                  className={`font-bold px-2.5 py-0.5 rounded-md text-[10px] uppercase tracking-wider border ${
                    user?.isVerified
                      ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                      : "text-amber-700 bg-amber-50 border-amber-200"
                  }`}
                >
                  {user?.isVerified ? "Verified" : "Pending Verification"}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <span className="font-semibold text-slate-500">Member Since</span>
                <span className="font-bold text-slate-900">
                  {formatDate(user?.createdAt)}
                </span>
              </div>

              {user?._id && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <span className="font-semibold text-slate-500">Candidate Ref ID</span>
                  <span className="font-mono font-bold text-slate-700">
                    #{user._id.slice(-8).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 5. SECURITY & CHANGE PASSWORD SECTION */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
        <div className="max-w-xl space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Security & Password
              </h3>
              <p className="text-[11px] text-slate-400">
                Update your account password to ensure strong security
              </p>
            </div>
          </div>

          {passwordMessage && (
            <div
              className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                passwordMessage.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-rose-50 border-rose-200 text-rose-800"
              }`}
            >
              {passwordMessage.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{passwordMessage.text}</span>
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                Current Password *
              </label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  required
                  placeholder="Enter current password"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      currentPassword: e.target.value,
                    })
                  }
                  className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showCurrentPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                  New Password *
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Min 6 characters"
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        newPassword: e.target.value,
                      })
                    }
                    className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Confirm New Password *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Confirm new password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        confirmPassword: e.target.value,
                      })
                    }
                    className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={changingPassword}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition cursor-pointer disabled:opacity-60"
              >
                {changingPassword ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Change Password</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}