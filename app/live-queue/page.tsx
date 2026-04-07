"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, Activity } from 'lucide-react';
import { Header } from '@/components/Header';
import supabase from '@/lib/supabase';

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  hospital_name: string;
}

interface QueueAppointment {
  id: string;
  appointment_date: string;
  slot_time: string;
  status: string;
  doctors: Doctor;
  live_queue: {
    id: string;
    queue_number: number;
    status: string;
    updated_at?: string;
  } | null;
}

export default function LiveQueuePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [queueAppointments, setQueueAppointments] = useState<QueueAppointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchQueueAppointments = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      setUser(user);

      const { data: userAppointments } = await supabase
        .from('appointments')
        .select('id, appointment_date, slot_time, status, doctors(*)')
        .eq('patient_id', user.id)
        .order('appointment_date', { ascending: true });

      const appointmentList = userAppointments || [];
      const appointmentIds = appointmentList.map((appointment: any) => appointment.id);

      const { data: queueData } = appointmentIds.length
        ? await supabase
            .from('live_queue')
            .select('id, appointment_id, queue_number, status, updated_at')
            .in('appointment_id', appointmentIds)
            .order('queue_number', { ascending: true })
        : { data: [] };

      const queueMap = new Map(
        (queueData || []).map((queueItem: any) => [queueItem.appointment_id, queueItem])
      );

      const appointmentsWithQueue = appointmentList
        .map((appointment: any) => ({
          ...appointment,
          live_queue: queueMap.get(appointment.id) || null,
        }))
        .filter((appointment: QueueAppointment) => appointment.live_queue);

      setQueueAppointments(appointmentsWithQueue);
      setIsLoading(false);
    };

    fetchQueueAppointments();
    const intervalId = window.setInterval(fetchQueueAppointments, 10000);

    return () => window.clearInterval(intervalId);
  }, [router]);

  const formatQueueStatus = (status?: string) => {
    if (status === 'in_progress') return 'In Progress';
    if (status === 'done') return 'Completed';
    return 'Waiting';
  };

  const getQueueStatusColor = (status?: string) => {
    if (status === 'in_progress') return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
    if (status === 'done') return 'bg-green-500/20 text-green-400 border border-green-500/30';
    return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
  };

  const waitingCount = queueAppointments.filter((item) => item.live_queue?.status === 'waiting').length;
  const inProgressCount = queueAppointments.filter((item) => item.live_queue?.status === 'in_progress').length;

  if (!user && isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a2828] via-[#0d3535] to-[#0a2828]">
      <Header />

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#14b8a6]/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#fbbf24]/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <main className="container mx-auto px-6 pt-32 pb-20 relative z-10">
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold text-white mb-4">Live Queue</h1>
          <p className="text-white/60 text-lg">Track your queue token and current consultation status</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <p className="text-white/60 text-sm mb-2">Queue Entries</p>
            <p className="text-4xl font-bold text-white">{queueAppointments.length}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <p className="text-white/60 text-sm mb-2">Waiting</p>
            <p className="text-4xl font-bold text-amber-300">{waitingCount}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <p className="text-white/60 text-sm mb-2">In Progress</p>
            <p className="text-4xl font-bold text-blue-300">{inProgressCount}</p>
          </div>
        </div>

        {queueAppointments.length === 0 ? (
          <div className="text-center py-20 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl">
            <div className="text-6xl mb-4">🩺</div>
            <h3 className="text-2xl font-semibold text-white mb-2">No live queue entries found</h3>
            <p className="text-white/60">Book an appointment first to get a live queue token.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {queueAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6"
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-white mb-1">
                      {appointment.doctors.name || appointment.doctors.specialization}
                    </h2>
                    <p className="text-[#14b8a6] text-sm">{appointment.doctors.specialization}</p>
                    <p className="text-white/60 text-sm mt-2">🏥 {appointment.doctors.hospital_name}</p>
                  </div>
                  <div className="inline-flex items-center justify-center min-w-16 h-16 px-4 rounded-2xl bg-[#14b8a6]/20 text-[#5eead4] text-2xl font-bold">
                    #{appointment.live_queue?.queue_number}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-white/70 text-sm">
                    <Clock className="w-4 h-4" />
                    <span>{appointment.appointment_date} at {appointment.slot_time}</span>
                  </div>

                  <div className="flex items-center gap-2 text-white/70 text-sm">
                    <Activity className="w-4 h-4" />
                    <span>Current status</span>
                  </div>

                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${getQueueStatusColor(appointment.live_queue?.status)}`}
                  >
                    {formatQueueStatus(appointment.live_queue?.status)}
                  </span>

                  {appointment.live_queue?.updated_at && (
                    <p className="text-white/50 text-xs pt-2 border-t border-white/10">
                      Last updated: {new Date(appointment.live_queue.updated_at).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
