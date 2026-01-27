"use client";

import { useState, useEffect } from 'react';
import { Search, Calendar } from 'lucide-react';
import { Header } from '@/components/Header';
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

export interface Appointment {
  id: string;
  doctor_id: string;
  appointment_date: string;
  slot_time: string;
  status: string;
  doctors: Doctor;
}

const specializations = [
  'All Specializations',
  'Cardiologist',
  'Neurologist',
  'Pediatrician',
  'Orthopedic Surgeon',
  'Dermatologist',
  'General Physician',
];

export default function AppointmentsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('All Specializations');
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingSlot, setBookingSlot] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    const getData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);

      // Get doctors - from profile logic
      const { data: doctors } = await supabase.from('doctors').select('*');
      const doctorsWithAvailability = doctors?.map((doctor: any) => ({
        ...doctor,
        name: doctor.name || doctor.specialization, // fallback to specialization if no name
        photo: '👨‍⚕️', // placeholder
        available: true, // assume available for now
      })) || [];
      setDoctors(doctorsWithAvailability);

      // Get appointments
      const { data: userAppointments } = await supabase
        .from('appointments')
        .select('*, doctors(*)')
        .eq('patient_id', user.id);
      setAppointments(userAppointments || []);
    };
    getData();
  }, [router]);

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialization = selectedSpecialization === 'All Specializations' ||
      doctor.specialization === selectedSpecialization;
    return matchesSearch && matchesSpecialization;
  });

  const handleBookAppointment = async () => {
    if (!bookingDoctor || !bookingDate || !bookingSlot) return;

    setIsBooking(true);
    try {
      // Insert appointment and get the id - from profile logic
      const { data: appointmentData, error } = await supabase
        .from('appointments')
        .insert({
          patient_id: user.id,
          doctor_id: bookingDoctor.id,
          appointment_date: bookingDate,
          slot_time: bookingSlot,
          status: 'pending',
        })
        .select('id')
        .single();
      if (error) throw error;

      // Get max queue number for the doctor
      const { data: maxQueue } = await supabase
        .from('live_queue')
        .select('queue_number')
        .eq('doctor_id', bookingDoctor.id)
        .order('queue_number', { ascending: false })
        .limit(1);
      const queueNumber = (maxQueue?.[0]?.queue_number || 0) + 1;

      // Insert queue token
      const { error: queueError } = await supabase
        .from('live_queue')
        .insert({
          appointment_id: appointmentData.id,
          doctor_id: bookingDoctor.id,
          queue_number: queueNumber,
          status: 'waiting',
        });
      if (queueError) throw queueError;

      alert('Appointment booked successfully!');

      setBookingDoctor(null);
      setBookingDate('');
      setBookingSlot('');
    } catch (err) {
      alert('Error booking appointment');
    } finally {
      setIsBooking(false);
    }
  };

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
          <h1 className="text-5xl font-bold text-white mb-4">Book Appointment</h1>
          <p className="text-white/60 text-lg">Find and book appointments with our expert doctors</p>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <input
              type="text"
              placeholder="Search by doctor name or specialization..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-[#14b8a6] transition-colors"
            />
          </div>

          {/* Specialization Filter */}
          <select
            value={selectedSpecialization}
            onChange={(e) => setSelectedSpecialization(e.target.value)}
            className="px-6 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#14b8a6] transition-colors min-w-[250px]"
          >
            {specializations.map((spec) => (
              <option key={spec} value={spec} className="bg-[#0f3535]">
                {spec}
              </option>
            ))}
          </select>
        </div>

        {/* Doctor Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDoctors.map((doctor) => (
            <div
              key={doctor.id}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300 hover:shadow-2xl hover:shadow-teal-500/10 hover:-translate-y-1"
            >
              {/* Doctor Photo */}
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center text-4xl shadow-lg">
                  {doctor.photo}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-white mb-1">{doctor.name}</h3>
                  <p className="text-[#14b8a6] text-sm">{doctor.specialization}</p>
                </div>
              </div>

              {/* Hospital */}
              <div className="mb-4 pb-4 border-b border-white/10">
                <p className="text-white/60 text-sm flex items-center">
                  <span className="mr-2">🏥</span>
                  {doctor.hospital_name}
                </p>
              </div>

              {/* Availability Badge */}
              <div className="mb-4">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                    doctor.available
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full mr-2 ${doctor.available ? 'bg-green-400' : 'bg-gray-400'}`}></span>
                  {doctor.available ? 'Available' : 'Not Available'}
                </span>
              </div>

              {/* Book Button */}
              <button
                onClick={() => setBookingDoctor(doctor)}
                disabled={!doctor.available}
                className={`w-full px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  doctor.available
                    ? 'bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] text-[#0a2828] shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/40 hover:scale-105'
                    : 'bg-white/5 text-white/30 cursor-not-allowed'
                }`}
              >
                {doctor.available ? (
                  <span className="flex items-center justify-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span>Book Appointment</span>
                  </span>
                ) : (
                  'Not Available'
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredDoctors.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-semibold text-white mb-2">No doctors found</h3>
            <p className="text-white/60">Try adjusting your search or filters</p>
          </div>
        )}

      </main>

      {/* Booking Modal - simplified from profile logic */}
      {bookingDoctor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#0f3535] rounded-2xl p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-semibold text-white mb-4">Book Appointment with {bookingDoctor.name}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-white/80 mb-2">Date</label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#14b8a6]"
                />
              </div>
              <div>
                <label className="block text-white/80 mb-2">Slot</label>
                <select
                  value={bookingSlot}
                  onChange={(e) => setBookingSlot(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#14b8a6]"
                >
                  <option value="" className="bg-[#0f3535]">Select slot</option>
                  <option value="9:00 AM" className="bg-[#0f3535]">9:00 AM</option>
                  <option value="10:00 AM" className="bg-[#0f3535]">10:00 AM</option>
                  <option value="11:00 AM" className="bg-[#0f3535]">11:00 AM</option>
                  <option value="2:00 PM" className="bg-[#0f3535]">2:00 PM</option>
                  <option value="3:00 PM" className="bg-[#0f3535]">3:00 PM</option>
                </select>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleBookAppointment}
                  disabled={isBooking}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] text-[#0a2828] font-semibold rounded-xl hover:shadow-lg transition-all"
                >
                  {isBooking ? 'Booking...' : 'Book'}
                </button>
                <button
                  onClick={() => setBookingDoctor(null)}
                  className="px-6 py-3 bg-white/5 text-white rounded-xl hover:bg-white/10 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
