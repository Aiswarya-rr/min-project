"use client"
import { Heart, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function BloodDonationCard() {
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-8 left-8 z-40 animate-bounce">
      <div className="relative bg-gradient-to-br from-red-500/20 to-pink-500/20 backdrop-blur-xl border border-red-300/30 rounded-2xl p-6 shadow-2xl shadow-red-500/20 max-w-xs">
        {/* Glow Effect */}
        <div className="absolute -inset-1 bg-gradient-to-br from-red-500 to-pink-500 rounded-2xl blur opacity-20"></div>

        <div className="relative">
          {/* Close Button */}
          <button
            onClick={() => setIsVisible(false)}
            className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            aria-label="Close donation card"
          >
            <X className="w-4 h-4 text-white" />
          </button>

          {/* Icon */}
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center mb-4 shadow-lg shadow-red-500/50">
            <Heart className="w-7 h-7 text-white fill-white animate-pulse" />
          </div>

          {/* Text */}
          <h3 className="text-xl font-semibold text-white mb-2">
            Donate Blood, Save Lives
          </h3>
          <p className="text-white/70 text-sm mb-4">
            Be a hero today. Register as a blood donor.
          </p>

          {/* Button */}
          <button
            onClick={() => router.push('/blood-donor/register')}
            className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-red-500 to-pink-600 text-white font-semibold shadow-lg shadow-red-500/50 hover:shadow-xl hover:shadow-red-500/60 hover:scale-105 transition-all duration-300"
          >
            Register as Donor
          </button>
        </div>
      </div>
    </div>
  );
}
