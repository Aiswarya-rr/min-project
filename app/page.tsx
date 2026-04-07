"use client";

import { Calendar, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Chatbot } from "@/components/Chatbot";
import { AuthService } from "@/app/backend/auth.service";
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const BloodDonationCard = dynamic(() => import('@/components/BloodDonationCard').then(mod => mod.BloodDonationCard), { ssr: false });

export default function Home() {
  const router = useRouter();
  const authService = new AuthService();

  const [typedText, setTypedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(150);

  const phrases = [
    'Book appointments, view reports, and consult doctors online',
    'Access your medical records anytime, anywhere',
    'Connect with healthcare professionals instantly',
  ];

  useEffect(() => {
    const handleTyping = () => {
      const currentPhrase = phrases[loopNum % phrases.length];
      
      if (isDeleting) {
        setTypedText(currentPhrase.substring(0, typedText.length - 1));
        setTypingSpeed(50);
      } else {
        setTypedText(currentPhrase.substring(0, typedText.length + 1));
        setTypingSpeed(100);
      }

      if (!isDeleting && typedText === currentPhrase) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && typedText === '') {
        setIsDeleting(false);
        setLoopNum(loopNum + 1);
      }
    };

    const timer = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timer);
  }, [typedText, isDeleting, loopNum, typingSpeed, phrases]);

  useEffect( ()=>{
    authService.getCurrentUserEmail().then((email) => {
      if (!email) {
        router.push('/login');
      }
    });
  },[])
  return (
    <>
      <section className="relative pt-32 pb-40 px-6 min-h-screen">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a2828] via-[#0d3535] to-[#0a2828]"></div>

        {/* Animated Glow */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-[#14b8a6]/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-[#fbbf24]/10 rounded-full blur-3xl animate-pulse delay-1000"></div>

        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Main Heading */}
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-white/90 to-white/80 bg-clip-text text-transparent leading-tight">
              Your Health, Our Priority
            </h1>

            {/* Subheading with Typing Effect */}
            <p className="text-xl md:text-2xl text-white/70 mb-12 max-w-2xl mx-auto h-16 flex items-center justify-center">
              <span>{typedText}</span>
              <span className="inline-block w-0.5 h-6 bg-[#fbbf24] ml-1 animate-pulse"></span>
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={() => router.push('/appointments')}
                className="group relative px-8 py-4 rounded-xl bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] text-[#0a2828] font-semibold shadow-xl shadow-amber-500/30 hover:shadow-2xl hover:shadow-amber-500/40 transition-all duration-300 overflow-hidden"
              >
                <span className="relative z-10 flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <span>Book Appointment</span>
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </button>
            </div>
          </div>
        </div>
      </section>
      <Chatbot />
      <BloodDonationCard />
    </>
  );
}
