// src/pages/Profile.tsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Profile page - peach & black theme
 * - Mocked actions: reconnect wallet, export, clear cache, delete account
 * - Safe MetaMask detection and connect flow
 */

const PEACH = "#ffb685";

type SettingsState = {
  darkMode: boolean;
  notifications: boolean;
  autoTrade: boolean;
  emailFrequency: "Daily Summary" | "Weekly Summary" | "Off";
  defaultPrice: string;
};

export default function Profile() {
  const navigate = useNavigate();

  // Mock user/profile state
  const [user, setUser] = useState({
    displayName: "Energy Trader",
    wallet: "0x371e84e634c845372f2210d6a7f33cea9f99896a",
    memberSince: "Nov 2025",
    completedTrades: 0,
    reputation: 50,
    totalSavings: 0.0,
  });

  const [walletBalance, setWalletBalance] = useState<number | null>(8.0416);
  const [energyTokens, setEnergyTokens] = useState<number | null>(0.0);

  const [editing, setEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({
    displayName: user.displayName,
    location: "Bengaluru, India",
    role: "Energy Trader",
  });

  const [settings, setSettings] = useState<SettingsState>({
    darkMode: true,
    notifications: true,
    autoTrade: false,
    emailFrequency: "Daily Summary",
    defaultPrice: "0.15",
  });

  const [isConnecting, setIsConnecting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Load saved mock profile from localStorage (optional)
  useEffect(() => {
    const saved = localStorage.getItem("profile");
    if (saved) {
      try {
        const p = JSON.parse(saved);
        setUser((u) => ({ ...u, ...p }));
      } catch {}
    }
  }, []);

  // Save profile on edit toggle off
  useEffect(() => {
    if (!editing) {
      localStorage.setItem("profile", JSON.stringify(user));
    }
  }, [editing, user]);

  // Wallet connect helper (safe check)
  const connectWallet = async () => {
    if (typeof window === "undefined") return alert("No browser environment");
    const anyWindow: any = window;
    if (!anyWindow.ethereum) {
      return alert("MetaMask (or compatible wallet) not found — please install it.");
    }
    try {
      setIsConnecting(true);
      const accounts = await anyWindow.ethereum.request({ method: "eth_requestAccounts" });
      const acct = Array.isArray(accounts) ? accounts[0] : accounts;
      setUser((u) => ({ ...u, wallet: acct }));
      // Optionally fetch balance via web3 / ethers here
      // mock update
      setWalletBalance((Math.random() * 10) + 1);
      alert("Wallet connected: " + acct.slice(0, 8) + "..." + acct.slice(-4));
    } catch (err: any) {
      console.error(err);
      alert(err?.message || "Failed to connect wallet");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleEditToggle = () => {
    if (editing) {
      // save
      setUser((u) => ({ ...u, displayName: profileForm.displayName }));
      setEditing(false);
      alert("Profile saved (mock)");
    } else {
      setEditing(true);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Mock CSV creation
      const csv = [
        ["field", "value"],
        ["displayName", user.displayName],
        ["wallet", user.wallet],
        ["memberSince", user.memberSince],
        ["completedTrades", String(user.completedTrades)],
        ["reputation", String(user.reputation)],
      ]
        .map((r) => r.join(","))
        .join("\n");

      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `energytrade_profile_${user.wallet.slice(2, 8)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      alert("Exported profile (mock).");
    } catch (err) {
      console.error(err);
      alert("Failed to export");
    } finally {
      setIsExporting(false);
    }
  };

  const handleClearCache = () => {
    if (!confirm("Clear local cache and settings?")) return;
    localStorage.clear();
    // reset to defaults
    setSettings({
      darkMode: true,
      notifications: true,
      autoTrade: false,
      emailFrequency: "Daily Summary",
      defaultPrice: "0.15",
    });
    alert("Local cache cleared (mock).");
  };

  const handleDeleteAccount = () => {
    if (!confirm("Delete your account permanently? This cannot be undone.")) return;
    // Mock: clear data and go to landing
    localStorage.clear();
    alert("Account deleted (mock). Redirecting to landing.");
    navigate("/");
  };

  const formatEth = (val: number | null) => (val === null ? "--" : `${val.toFixed(4)} ETH`);

  return (
    <div className="min-h-screen bg-[#0f1116] text-white font-sans">
      {/* Header */}
      <div
        className="sticky top-0 z-40 flex items-center justify-between px-6 py-4"
        style={{ background: "linear-gradient(90deg,#0a0b0d, #061018)" }}
      >
        <div className="flex items-center gap-4">
          <div
            className="w-10 h-10 rounded-md flex items-center justify-center"
            style={{ background: `linear-gradient(135deg, ${PEACH}, #ff8f4a)` }}
          >
            <span className="text-black font-bold">⚡</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Profile</h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/")}
            className="px-4 py-2 rounded-lg font-semibold text-black"
            style={{ background: PEACH }}
          >
            ← Back to Dashboard
          </button>
          <button
            onClick={() => connectWallet()}
            className="px-4 py-2 rounded-lg font-semibold bg-[#111214] border border-[#2b2b2b] hover:brightness-110"
            disabled={isConnecting}
          >
            {isConnecting ? "Connecting..." : "Reconnect Wallet"}
          </button>
        </div>
      </div>

      {/* Main content */}
      <main className="px-6 md:px-12 lg:px-20 py-8 space-y-8">
        {/* Profile banner */}
        <section className="bg-[#13161A] rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-[#1f2226]">
          <div className="flex items-center gap-5">
            <div
              className="w-28 h-28 rounded-full flex items-center justify-center text-3xl"
              style={{
                background: "radial-gradient(circle at 30% 20%, #6ee7b7, #60a5fa)",
              }}
            >
              <span style={{ fontSize: 28 }}>🙂</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold">{user.displayName}</h2>
              <div className="text-sm text-gray-300 mt-1 break-all">{user.wallet}</div>
              <div className="mt-3 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-700/40 text-green-300">
                  Active
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#2b2b2b] text-[#b9d6ff]">
                  Verified
                </span>
              </div>
            </div>
          </div>

          <div className="ml-auto">
            <button
              onClick={handleEditToggle}
              className="px-4 py-2 rounded-lg border border-[#2b2b2b] bg-transparent text-white font-semibold hover:bg-white/5"
            >
              {editing ? "Save Profile" : "Edit Profile"}
            </button>
          </div>
        </section>

        {/* Stats cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <div className="bg-[#13161A] rounded-2xl p-6 border border-[#1f2226]">
            <p className="text-gray-300 text-sm">Member Since</p>
            <div className="text-2xl font-bold mt-2">{user.memberSince}</div>
          </div>

          <div className="bg-[#13161A] rounded-2xl p-6 border border-[#1f2226]">
            <p className="text-gray-300 text-sm">Completed Trades</p>
            <div className="text-2xl font-bold mt-2">{user.completedTrades}</div>
          </div>

          <div className="bg-[#13161A] rounded-2xl p-6 border border-[#1f2226]">
            <p className="text-gray-300 text-sm">Reputation Score</p>
            <div className="text-2xl font-bold mt-2">{user.reputation}</div>
          </div>

          <div className="bg-[#13161A] rounded-2xl p-6 border border-[#1f2226]">
            <p className="text-gray-300 text-sm">Total Savings</p>
            <div className="text-2xl font-bold mt-2">${user.totalSavings.toFixed(2)}</div>
          </div>
        </section>

        {/* Two-column: Wallet Info + Settings */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Wallet Info */}
          <div className="bg-[#13161A] rounded-2xl p-6 border border-[#1f2226] space-y-4">
            <h3 className="text-lg font-semibold">💳 Wallet Information</h3>

            <div className="bg-[#0f1116] p-4 rounded-lg border border-[#212325]">
              <label className="text-gray-400 text-sm block mb-1">Wallet Address</label>
              <div className="px-3 py-2 rounded-md bg-[#0b0c0e] text-sm break-all">{user.wallet}</div>

              <div className="mt-4">
                <label className="text-gray-400 text-sm block mb-1">Balance</label>
                <div className="text-3xl font-bold text-[#8aa3ff]">{formatEth(walletBalance)}</div>
              </div>

              <div className="mt-4">
                <label className="text-gray-400 text-sm block mb-1">Energy Tokens</label>
                <div className="text-2xl font-bold text-[#34d399]">{energyTokens?.toFixed(2)} kWh</div>
              </div>

              <div className="mt-4">
                <button
                  onClick={connectWallet}
                  className="w-full px-4 py-3 rounded-lg font-semibold"
                  style={{ background: PEACH, color: "black" }}
                >
                  Reconnect Wallet
                </button>
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="bg-[#13161A] rounded-2xl p-6 border border-[#1f2226] space-y-4">
            <h3 className="text-lg font-semibold">⚙️ Settings</h3>

            <div className="grid grid-cols-1 gap-3">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.darkMode}
                  onChange={(e) => setSettings({ ...settings, darkMode: e.target.checked })}
                />
                <span className="text-gray-300">Dark Mode</span>
              </label>

              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={(e) => setSettings({ ...settings, notifications: e.target.checked })}
                />
                <span className="text-gray-300">Enable Notifications</span>
              </label>

              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.autoTrade}
                  onChange={(e) => setSettings({ ...settings, autoTrade: e.target.checked })}
                />
                <span className="text-gray-300">Auto-Trade Surplus Energy</span>
              </label>

              <div className="mt-2">
                <label className="text-gray-400 text-sm block mb-1">Email Notifications</label>
                <select
                  className="w-full px-3 py-2 rounded-md bg-[#0b0c0e]"
                  value={settings.emailFrequency}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      emailFrequency: e.target.value as SettingsState["emailFrequency"],
                    })
                  }
                >
                  <option>Daily Summary</option>
                  <option>Weekly Summary</option>
                  <option>Off</option>
                </select>
              </div>

              <div className="mt-2">
                <label className="text-gray-400 text-sm block mb-1">Default Price ($/kWh)</label>
                <input
                  className="w-full px-3 py-2 rounded-md bg-[#0b0c0e]"
                  value={settings.defaultPrice}
                  onChange={(e) => setSettings({ ...settings, defaultPrice: e.target.value })}
                />
              </div>

              <div className="mt-3">
                <button
                  onClick={() => {
                    alert("Settings saved (mock)");
                    // persist settings locally
                    localStorage.setItem("settings", JSON.stringify(settings));
                  }}
                  className="w-full px-4 py-3 rounded-lg font-semibold"
                  style={{ background: PEACH, color: "black" }}
                >
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Account Actions */}
        <section className="bg-[#13161A] rounded-2xl p-6 border border-[#1f2226] space-y-4">
          <h3 className="text-lg font-semibold">🔐 Account Actions</h3>

          <div className="space-y-3">
            <button
              onClick={handleExport}
              className="w-full text-left px-4 py-3 rounded-lg border border-[#212325] bg-transparent"
            >
              Export All Data
            </button>

            <button
              onClick={handleClearCache}
              className="w-full text-left px-4 py-3 rounded-lg border border-[#212325] bg-transparent"
            >
              Clear Cache
            </button>

            <button
              onClick={handleDeleteAccount}
              className="w-full text-left px-4 py-3 rounded-lg text-white font-semibold"
              style={{ background: "#ef4444" }}
            >
              Delete Account
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
