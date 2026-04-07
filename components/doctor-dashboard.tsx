"use client";

import { useState, useEffect } from 'react';
import { DoctorLayout } from './doctor-layout';
import { Users, Calendar, Clock, TrendingUp, FileText, Activity } from 'lucide-react';
import supabase from '@/lib/supabase';

interface DoctorDashboardProps {
  user: any;
}

interface QueueItem {
  id: string;
  appointment_id: string;
  doctor_id: string;
  queue_number: number;
  status: string;
  updated_at?: string;
  appointment_date?: string;
  slot_time?: string;
  patient_id?: string;
  patient_name: string;
}

export function DoctorDashboard({ user }: DoctorDashboardProps) {
  const [stats, setStats] = useState([
    { label: 'Patients Today', value: '0', icon: Users, color: 'from-blue-500 to-blue-600' },
    { label: 'In Queue', value: '0', icon: Clock, color: 'from-amber-500 to-amber-600' },
    { label: 'Completed', value: '0', icon: TrendingUp, color: 'from-green-500 to-green-600' },
    { label: 'Appointments', value: '0', icon: Calendar, color: 'from-purple-500 to-purple-600' },
  ]);

  const [queueItems, setQueueItems] = useState<QueueItem[]>([]);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      const { data: queueData } = await supabase
        .from('live_queue')
        .select('id, appointment_id, doctor_id, queue_number, status, updated_at')
        .eq('doctor_id', user.id)
        .order('queue_number');

      const queue = (queueData || []) as QueueItem[];

      const appointmentIds = queue
        .map((item) => item.appointment_id)
        .filter(Boolean);

      const { data: appointmentsData } = appointmentIds.length
        ? await supabase
            .from('appointments')
            .select('id, patient_id, appointment_date, slot_time')
            .in('id', appointmentIds)
        : { data: [] };

      const appointmentsMap = new Map(
        (appointmentsData || []).map((appointment: any) => [appointment.id, appointment])
      );

      const patientIds = (appointmentsData || [])
        .map((appointment: any) => appointment.patient_id)
        .filter(Boolean);

      const uniquePatientIds = Array.from(new Set(patientIds));

      const { data: profilesData } = uniquePatientIds.length
        ? await supabase
            .from('profiles')
            .select('id, full_name')
            .in('id', uniquePatientIds)
        : { data: [] };

      const profilesMap = new Map(
        (profilesData || []).map((profile: any) => [profile.id, profile.full_name])
      );

      const enrichedQueue = queue.map((item) => {
        const appointment = appointmentsMap.get(item.appointment_id);

        return {
          ...item,
          appointment_date: appointment?.appointment_date,
          slot_time: appointment?.slot_time,
          patient_id: appointment?.patient_id,
          patient_name: profilesMap.get(appointment?.patient_id) || `Patient ${item.queue_number}`,
        };
      });

      setQueueItems(enrichedQueue);

      const inQueue = enrichedQueue.filter((q) => q.status === 'waiting').length;
      const completed = enrichedQueue.filter((q) => q.status === 'done').length;
      const total = enrichedQueue.length;

      setStats([
        { label: 'Patients Today', value: total.toString(), icon: Users, color: 'from-blue-500 to-blue-600' },
        { label: 'In Queue', value: inQueue.toString(), icon: Clock, color: 'from-amber-500 to-amber-600' },
        { label: 'Completed', value: completed.toString(), icon: TrendingUp, color: 'from-green-500 to-green-600' },
        { label: 'Appointments', value: total.toString(), icon: Calendar, color: 'from-purple-500 to-purple-600' },
      ]);
    };

    fetchData();

    const intervalId = window.setInterval(fetchData, 15000);

    return () => window.clearInterval(intervalId);
  }, [user]);

  const updateQueueStatus = async (id: string, status: 'waiting' | 'in_progress' | 'done') => {
    setIsUpdating(id);

    await supabase
      .from('live_queue')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);

    setQueueItems((currentItems) =>
      currentItems.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              updated_at: new Date().toISOString(),
            }
          : item
      )
    );

    setIsUpdating(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'In Progress':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Waiting':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      default:
        return 'bg-white/5 text-white/60 border-white/10';
    }
  };

  const formatStatus = (status: string) => {
    if (status === 'in_progress') return 'In Progress';
    if (status === 'done') return 'Completed';
    return 'Waiting';
  };

  return (
    <DoctorLayout activePage="dashboard">
      <div className="p-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Welcome back, Doctor</h1>
          <p className="text-white/60">Here's what's happening with your patients today</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <p className="text-white/60 text-sm mb-1">{stat.label}</p>
                <p className="text-4xl font-bold text-white">{stat.value}</p>
              </div>
            );
          })}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Patients */}
          <div className="lg:col-span-2 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
                <Activity className="w-6 h-6 text-[#14b8a6]" />
                <span>Today's Patients</span>
              </h2>
              <a
                href="/doctor"
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#14b8a6] to-[#0d9488] text-white font-medium hover:shadow-lg transition-all"
              >
                Manage Queue
              </a>
            </div>

            <div className="space-y-3">
              {queueItems.length === 0 && (
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 text-white/60">
                  No patients are currently in the live queue.
                </div>
              )}

              {queueItems.map((patient) => (
                <div
                  key={patient.id}
                  className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all"
                >
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="inline-flex items-center justify-center min-w-10 h-10 px-3 rounded-full bg-[#14b8a6]/20 text-[#5eead4] font-bold">
                          #{patient.queue_number}
                        </span>
                        <div>
                          <h3 className="text-white font-semibold">{patient.patient_name}</h3>
                          <p className="text-white/60 text-sm">
                            {patient.appointment_date || 'No date'} at {patient.slot_time || 'No slot'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 xl:items-end">
                      <span
                        className={`px-3 py-1 rounded-full border text-sm font-medium w-fit ${getStatusColor(
                          formatStatus(patient.status)
                        )}`}
                      >
                        {formatStatus(patient.status)}
                      </span>

                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => updateQueueStatus(patient.id, 'waiting')}
                          disabled={isUpdating === patient.id || patient.status === 'waiting'}
                          className="px-3 py-2 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 disabled:opacity-50"
                        >
                          Waiting
                        </button>
                        <button
                          onClick={() => updateQueueStatus(patient.id, 'in_progress')}
                          disabled={isUpdating === patient.id || patient.status === 'in_progress'}
                          className="px-3 py-2 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-500/30 disabled:opacity-50"
                        >
                          Start
                        </button>
                        <button
                          onClick={() => updateQueueStatus(patient.id, 'done')}
                          disabled={isUpdating === patient.id || patient.status === 'done'}
                          className="px-3 py-2 rounded-lg bg-green-500/20 text-green-300 border border-green-500/30 disabled:opacity-50"
                        >
                          Complete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Appointments */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-2">
              <Calendar className="w-6 h-6 text-[#fbbf24]" />
              <span>Upcoming</span>
            </h2>

            <div className="space-y-4">
              {queueItems.filter((item) => item.status !== 'done').slice(0, 3).map((appointment) => (
                <div
                  key={appointment.id}
                  className="bg-white/5 border border-white/10 rounded-xl p-4"
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] flex items-center justify-center text-[#0a2828] font-bold">
                      {appointment.patient_name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-white font-medium">{appointment.patient_name}</p>
                      <p className="text-white/60 text-sm">Queue #{appointment.queue_number}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-white/60 text-sm">
                    <Clock className="w-4 h-4" />
                    <span>{appointment.slot_time || 'No slot assigned'}</span>
                  </div>
                </div>
              ))}

              {queueItems.filter((item) => item.status !== 'done').length === 0 && (
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-white/60">
                  No upcoming queue entries.
                </div>
              )}

              <button className="w-full py-3 rounded-xl border border-white/20 text-white/70 hover:bg-white/5 transition-all">
                View All Appointments
              </button>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <a
            href="/doctor"
            className="bg-gradient-to-br from-[#14b8a6]/20 to-[#0d9488]/20 border border-[#14b8a6]/30 rounded-2xl p-6 hover:from-[#14b8a6]/30 hover:to-[#0d9488]/30 transition-all group"
          >
            <Users className="w-8 h-8 text-[#14b8a6] mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Manage Queue</h3>
            <p className="text-white/60">View and manage patient queue</p>
          </a>

          <a
            href="/reports"
            className="bg-gradient-to-br from-[#fbbf24]/20 to-[#f59e0b]/20 border border-[#fbbf24]/30 rounded-2xl p-6 hover:from-[#fbbf24]/30 hover:to-[#f59e0b]/30 transition-all group"
          >
            <FileText className="w-8 h-8 text-[#fbbf24] mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Medical Reports</h3>
            <p className="text-white/60">View uploaded reports</p>
          </a>

          <a
            href="/reports"
            className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 border border-purple-500/30 rounded-2xl p-6 hover:from-purple-500/30 hover:to-purple-600/30 transition-all group"
          >
            <FileText className="w-8 h-8 text-purple-400 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Prescriptions</h3>
            <p className="text-white/60">Access prescriptions</p>
          </a>
        </div>
      </div>
    </DoctorLayout>
  );
}
