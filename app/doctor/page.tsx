"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import supabase from "@/lib/supabase";
import { DoctorDashboard } from "@/components/doctor-dashboard";

interface QueueItem {
  id: string;
  appointment_id: string;
  queue_number: number;
  status: string;
}

const Doctor = () => {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const getData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);

      const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(profile);

      if (profile.role !== 'doctor') {
        router.push('/');
        return;
      }
    };
    getData();
  }, [router]);

  if (!profile) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return <DoctorDashboard user={user} />;
};

export default Doctor;
