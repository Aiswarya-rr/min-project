"use client";

import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { MyAppointments } from '@/components/MyAppointments';
import supabase from '@/lib/supabase';
import { useRouter } from 'next/navigation';

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  hospital_name: string;
  photo: string;
  available: boolean;
  experience_years: number;
  consultation_fee: number;
}

interface Appointment {
  id: string;
  doctor_id: string;
  appointment_date: string;
  slot_time: string;
  status: string;
  doctors: Doctor;
  live_queue?: {
    id: string;
    queue_number: number;
    status: string;
    updated_at?: string;
  } | null;
}

export default function MyAppointmentsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    const getData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);

      // Get appointments
      const { data: userAppointments } = await supabase
        .from('appointments')
        .select('*, doctors(*)')
        .eq('patient_id', user.id);

      const appointmentList = userAppointments || [];
      const appointmentIds = appointmentList.map((appointment) => appointment.id);

      const { data: queueData } = appointmentIds.length
        ? await supabase
            .from('live_queue')
            .select('id, appointment_id, queue_number, status, updated_at')
            .in('appointment_id', appointmentIds)
        : { data: [] };

      const queueMap = new Map(
        (queueData || []).map((queueItem: any) => [queueItem.appointment_id, queueItem])
      );

      setAppointments(
        appointmentList.map((appointment) => ({
          ...appointment,
          live_queue: queueMap.get(appointment.id) || null,
        }))
      );
    };
    getData();
  }, [router]);

  if (!user) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a2828] via-[#0d3535] to-[#0a2828]">
      <Header />

      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#14b8a6]/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#fbbf24]/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <main className="container mx-auto px-6 pt-32 pb-20 relative z-10">
        {/* Page Title */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold text-white mb-4">My Appointments</h1>
          <p className="text-white/60 text-lg">View and manage your booked appointments</p>
        </div>

        <MyAppointments appointments={appointments} />

        {/* Empty State */}
        {appointments.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📅</div>
            <h3 className="text-2xl font-semibold text-white mb-2">No appointments booked</h3>
            <p className="text-white/60">Book your first appointment to get started</p>
          </div>
        )}
      </main>
    </div>
  );
}
