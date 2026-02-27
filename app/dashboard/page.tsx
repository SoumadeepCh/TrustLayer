"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  Shield,
  LogOut,
  Monitor,
  Clock,
  Globe,
  User,
  Mail,
  ShieldCheck,
  Activity,
  Loader2,
} from "lucide-react";

interface DeviceInfo {
  id: string;
  userAgent: string;
  ipAddress: string;
  trusted: boolean;
  lastActive: string;
}

interface SessionInfo {
  id: string;
  device: DeviceInfo | null;
  expiresAt: string;
  createdAt: string;
}

interface UserData {
  id: string;
  email: string;
  name: string | null;
  role: string;
  verified: boolean;
  createdAt: string;
}

interface MeResponse {
  user: UserData;
  session: SessionInfo;
  devices: DeviceInfo[];
  activeSessions: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMe();
  }, []);

  const fetchMe = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (!res.ok) {
        router.push("/login");
        return;
      }
      const json = await res.json();
      setData(json);
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Logged out successfully");
      router.push("/login");
    } catch {
      toast.error("Logout failed");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) return null;

  const { user, session, devices, activeSessions } = data;

  return (
    <div className="min-h-screen bg-background">
      {/* Top nav */}
      <nav className="border-b border-card-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Shield className="w-7 h-7 text-primary" />
            <span className="text-lg font-bold tracking-tight">
              TrustLayer
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium">{user.name || user.email}</p>
              <p className="text-xs text-muted">{user.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-accent hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold mb-1">Security Dashboard</h1>
          <p className="text-muted text-sm">
            Monitor your identity, sessions, and device trust
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Activity,
              label: "Active Sessions",
              value: activeSessions,
              color: "text-primary",
              bg: "bg-primary-light",
            },
            {
              icon: Monitor,
              label: "Known Devices",
              value: devices.length,
              color: "text-secondary",
              bg: "bg-blue-50 dark:bg-blue-950/30",
            },
            {
              icon: ShieldCheck,
              label: "Account Status",
              value: user.verified ? "Verified" : "Unverified",
              color: user.verified ? "text-success" : "text-warning",
              bg: user.verified
                ? "bg-green-50 dark:bg-green-950/30"
                : "bg-yellow-50 dark:bg-yellow-950/30",
            },
            {
              icon: Clock,
              label: "Session Expires",
              value: new Date(session.expiresAt).toLocaleDateString(),
              color: "text-muted",
              bg: "bg-muted-bg",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-5 rounded-2xl border border-card-border bg-card"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2 rounded-xl ${stat.bg}`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <span className="text-xs font-medium text-muted uppercase tracking-wider">
                  {stat.label}
                </span>
              </div>
              <p className="text-xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* User profile */}
        <div className="rounded-2xl border border-card-border bg-card p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Identity Profile
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: User, label: "Name", value: user.name || "Not set" },
              { icon: Mail, label: "Email", value: user.email },
              { icon: ShieldCheck, label: "Role", value: user.role },
              {
                icon: Clock,
                label: "Member Since",
                value: new Date(user.createdAt).toLocaleDateString(),
              },
            ].map((field) => (
              <div
                key={field.label}
                className="flex items-center gap-3 p-3 rounded-xl bg-muted-bg"
              >
                <field.icon className="w-4 h-4 text-muted shrink-0" />
                <div>
                  <p className="text-xs text-muted">{field.label}</p>
                  <p className="text-sm font-medium">{field.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Current session */}
        <div className="rounded-2xl border border-card-border bg-card p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Current Session
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3 rounded-xl bg-muted-bg">
              <p className="text-xs text-muted mb-1">Session ID</p>
              <p className="text-sm font-mono break-all">{session.id}</p>
            </div>
            <div className="p-3 rounded-xl bg-muted-bg">
              <p className="text-xs text-muted mb-1">Created</p>
              <p className="text-sm font-medium">
                {new Date(session.createdAt).toLocaleString()}
              </p>
            </div>
            {session.device && (
              <>
                <div className="p-3 rounded-xl bg-muted-bg">
                  <p className="text-xs text-muted mb-1">Device IP</p>
                  <p className="text-sm font-medium">
                    {session.device.ipAddress}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-muted-bg">
                  <p className="text-xs text-muted mb-1">User Agent</p>
                  <p className="text-sm font-medium truncate">
                    {session.device.userAgent}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Devices */}
        <div className="rounded-2xl border border-card-border bg-card p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Monitor className="w-5 h-5 text-primary" />
            Known Devices
          </h2>
          {devices.length === 0 ? (
            <p className="text-sm text-muted">No devices recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {devices.map((device) => (
                <div
                  key={device.id}
                  className="flex items-start gap-4 p-4 rounded-xl bg-muted-bg"
                >
                  <div className="p-2 rounded-xl bg-card border border-card-border">
                    <Monitor className="w-5 h-5 text-muted" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium truncate">
                        {device.userAgent.substring(0, 60)}
                        {device.userAgent.length > 60 ? "..." : ""}
                      </p>
                      {device.trusted && (
                        <span className="shrink-0 text-xs px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-success font-medium">
                          Trusted
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted">
                      <span className="flex items-center gap-1">
                        <Globe className="w-3 h-3" />
                        {device.ipAddress}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Last active:{" "}
                        {new Date(device.lastActive).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
