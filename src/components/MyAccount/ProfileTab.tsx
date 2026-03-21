"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";

interface ProfileTabProps {
  onProfileUpdate?: () => void;
}

export default function ProfileTab({ onProfileUpdate }: ProfileTabProps) {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<{ fullName?: string; email?: string; phone?: string } | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");

  useEffect(() => {
    fetch("/api/v1/user/profile")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          setProfile(res.data);
          setFullName(res.data.fullName || "");
          setPhone(res.data.phone || "");
        }
      })
      .catch(() => {});
  }, []);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage("");
    setProfileSaving(true);
    try {
      const res = await fetch("/api/v1/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: fullName.trim() || undefined, phone: phone.trim() || undefined }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setProfileMessage("Profile updated successfully.");
        onProfileUpdate?.();
      } else {
        setProfileMessage(data.message || "Failed to update profile.");
      }
    } catch {
      setProfileMessage("Failed to update profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage("");
    if (newPassword !== confirmPassword) {
      setPasswordMessage("Passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMessage("New password must be at least 6 characters.");
      return;
    }
    setPasswordSaving(true);
    try {
      const res = await fetch("/api/v1/user/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPasswordMessage("Password changed successfully.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setPasswordMessage(data.message || "Failed to change password.");
      }
    } catch {
      setPasswordMessage("Failed to change password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h3 className="font-medium text-lg text-dark mb-4">Account Details</h3>
        <form onSubmit={handleProfileSubmit} className="bg-white shadow-1 rounded-xl p-6 space-y-4">
          {profileMessage && (
            <div className={`p-3 rounded-md text-sm ${profileMessage.includes("success") ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
              {profileMessage}
            </div>
          )}
          <div>
            <label className="block mb-1.5 text-sm font-medium">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-md border border-gray-3 py-2.5 px-4"
            />
          </div>
          <div>
            <label className="block mb-1.5 text-sm font-medium">Email</label>
            <input
              type="email"
              value={profile?.email || ""}
              disabled
              className="w-full rounded-md border border-gray-3 py-2.5 px-4 bg-gray-1"
            />
            <p className="text-xs text-dark-2 mt-1">Email cannot be changed here.</p>
          </div>
          <div>
            <label className="block mb-1.5 text-sm font-medium">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-md border border-gray-3 py-2.5 px-4"
            />
          </div>
          <button
            type="submit"
            disabled={profileSaving}
            className="inline-flex font-medium text-white bg-blue py-2.5 px-6 rounded-md hover:bg-blue-dark disabled:opacity-50"
          >
            {profileSaving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      <div>
        <h3 className="font-medium text-lg text-dark mb-4">Password Change</h3>
        <form onSubmit={handlePasswordSubmit} className="bg-white shadow-1 rounded-xl p-6 space-y-4">
          {passwordMessage && (
            <div className={`p-3 rounded-md text-sm ${passwordMessage.includes("success") ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
              {passwordMessage}
            </div>
          )}
          <div>
            <label className="block mb-1.5 text-sm font-medium">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="w-full rounded-md border border-gray-3 py-2.5 px-4"
            />
          </div>
          <div>
            <label className="block mb-1.5 text-sm font-medium">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
              className="w-full rounded-md border border-gray-3 py-2.5 px-4"
            />
          </div>
          <div>
            <label className="block mb-1.5 text-sm font-medium">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full rounded-md border border-gray-3 py-2.5 px-4"
            />
          </div>
          <button
            type="submit"
            disabled={passwordSaving}
            className="inline-flex font-medium text-white bg-blue py-2.5 px-6 rounded-md hover:bg-blue-dark disabled:opacity-50"
          >
            {passwordSaving ? "Changing..." : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
