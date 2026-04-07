"use client";

import { useState, useEffect } from 'react';
import { Bell, User, FileText, Calendar, LogOut, Settings, Activity } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { AuthService } from '@/app/backend/auth.service';
import { toast } from 'sonner';

export function Header() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const router = useRouter();
  const [userProfile, setUserProfile] = useState<{fullName: string | null, email: string | null} | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const handleLogout = async () => {
    const authService = new AuthService();
    await authService.logout();
    toast.success("Logout successful");
    router.push('/login');
    setIsDropdownOpen(false);
  };

  useEffect(() => {
    const authService = new AuthService();
    authService.getCurrentUserProfile().then(setUserProfile);
    authService.getCurrentUserId().then(setUserId);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0a2828]/80 backdrop-blur-lg border-b border-white/10">
      <div className="container mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center shadow-lg shadow-teal-500/30">
            <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
              <div className="w-3 h-3 bg-white rounded-full"></div>
            </div>
          </div>
          <span className="text-2xl font-semibold bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
            HealthCare+
          </span>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          <a href="/" className="text-white/90 hover:text-white transition-colors">
            Home
          </a>
        
          <a href="/servicess" className="text-white/90 hover:text-white transition-colors">
            Services
          </a>
          <a href="/appointments" className="text-white/90 hover:text-white transition-colors">
            Book Appointment
          </a>
          <a href="/blood-donor/register" className="text-white/90 hover:text-white transition-colors">
            Blood Donation
          </a>
          
        </nav>

        {/* Right Section */}
        <div className="flex items-center space-x-4">
          {/* Notification */}
          <button className="relative p-2 rounded-lg hover:bg-white/10 transition-colors">
            <Bell className="w-6 h-6 text-white/90" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-[#fbbf24] rounded-full"></span>
          </button>

          {/* User Avatar with Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center space-x-2 p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] flex items-center justify-center shadow-lg shadow-amber-500/30">
                <User className="w-5 h-5 text-[#0a2828]" />
              </div>
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-[#0f3535]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl overflow-hidden">
                <div className="p-4 border-b border-white/10">
                  <p className="text-white font-medium">{userProfile?.fullName || "User"}</p>
                  <p className="text-white/60 text-sm">{userProfile?.email || "user@example.com"}</p>
                </div>
                <div className="py-2">
                  <button
                    onClick={() => {
                      if (userId) router.push(`/profile/${userId}`);
                      setIsDropdownOpen(false);
                    }}
                    className="w-full px-4 py-3 flex items-center space-x-3 hover:bg-white/5 transition-colors text-white/90">
                    <Settings className="w-5 h-5" />
                    <span>Edit Profile</span>
                  </button>
                  <button
                    onClick={() => {
                      router.push('/reports');
                      setIsDropdownOpen(false);
                    }}
                    className="w-full px-4 py-3 flex items-center space-x-3 hover:bg-white/5 transition-colors text-white/90"
                  >
                    <FileText className="w-5 h-5" />
                    <span>Medical Reports</span>
                  </button>
                  <button
                    onClick={() => {
                      router.push('/my-appointments');
                      setIsDropdownOpen(false);
                    }}
                    className="w-full px-4 py-3 flex items-center space-x-3 hover:bg-white/5 transition-colors text-white/90"
                  >
                    <Calendar className="w-5 h-5" />
                    <span>My Appointments</span>
                  </button>
                  <button
                    onClick={() => {
                      router.push('/live-queue');
                      setIsDropdownOpen(false);
                    }}
                    className="w-full px-4 py-3 flex items-center space-x-3 hover:bg-white/5 transition-colors text-white/90"
                  >
                    <Activity className="w-5 h-5" />
                    <span>Live Queue</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 flex items-center space-x-3 hover:bg-white/5 transition-colors text-red-400">
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
