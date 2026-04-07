"use client";

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  hospital_name: string;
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

interface MyAppointmentsProps {
  appointments: Appointment[];
}

export function MyAppointments({ appointments }: MyAppointmentsProps) {
  if (appointments.length === 0) return null;

  const getAppointmentStatusColor = (status: string) => {
    if (status === 'pending') return 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30';
    if (status === 'confirmed') return 'bg-green-500/20 text-green-400 border border-green-500/30';
    return 'bg-red-500/20 text-red-400 border border-red-500/30';
  };

  const getAppointmentStatusDot = (status: string) => {
    if (status === 'pending') return 'bg-yellow-400';
    if (status === 'confirmed') return 'bg-green-400';
    return 'bg-red-400';
  };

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

  return (
    <div className="mt-16">
      <h2 className="text-3xl font-bold text-white mb-8">My Appointments</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {appointments.map((appointment) => (
          <div
            key={appointment.id}
            className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6"
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center text-2xl shadow-lg">
                👨‍⚕️
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-white mb-1">{appointment.doctors.name || appointment.doctors.specialization}</h3>
                <p className="text-[#14b8a6] text-sm">{appointment.doctors.specialization}</p>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-white/60 text-sm">🏥 {appointment.doctors.hospital_name}</p>
              <p className="text-white/60 text-sm">📅 {appointment.appointment_date}</p>
              <p className="text-white/60 text-sm">⏰ {appointment.slot_time}</p>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${getAppointmentStatusColor(appointment.status)}`}
              >
                <span
                  className={`w-2 h-2 rounded-full mr-2 ${getAppointmentStatusDot(appointment.status)}`}
                ></span>
                {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
              </span>
              {appointment.live_queue && (
                <div className="pt-3 mt-3 border-t border-white/10 space-y-2">
                  <p className="text-[#5eead4] text-sm font-medium">
                    Live Queue Token: #{appointment.live_queue.queue_number}
                  </p>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${getQueueStatusColor(appointment.live_queue.status)}`}
                  >
                    {formatQueueStatus(appointment.live_queue.status)}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
