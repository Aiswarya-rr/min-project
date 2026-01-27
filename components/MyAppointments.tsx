"use client";

import { Appointment } from '@/app/appointments/page';

interface MyAppointmentsProps {
  appointments: Appointment[];
}

export function MyAppointments({ appointments }: MyAppointmentsProps) {
  if (appointments.length === 0) return null;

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
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                  appointment.status === 'pending'
                    ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                    : appointment.status === 'confirmed'
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-red-500/20 text-red-400 border border-red-500/30'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full mr-2 ${
                    appointment.status === 'pending'
                      ? 'bg-yellow-400'
                      : appointment.status === 'confirmed'
                      ? 'bg-green-400'
                      : 'bg-red-400'
                  }`}
                ></span>
                {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
