"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import supabase from "@/lib/supabase";

interface Doctor {
  id: string;
  specialization: string;
  experience_years: number;
  hospital_name: string;
  consultation_fee: number;
}

interface Appointment {
  id: string;
  doctor_id: string;
  appointment_date: string;
  slot_time: string;
  status: string;
  doctors: Doctor;
}

interface LiveQueue {
  queue_number: number;
  status: string;
}

interface MedicalHistory {
  id: string;
  diagnosis: string;
  symptoms: string;
  medicines: string;
  notes: string;
  created_at: string;
}

const Profile = () => {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [liveQueue, setLiveQueue] = useState<LiveQueue | null>(null);
  const [medicalHistory, setMedicalHistory] = useState<MedicalHistory[]>([]);
  const [bookingDoctor, setBookingDoctor] = useState<string>("");
  const [bookingDate, setBookingDate] = useState<string>("");
  const [bookingSlot, setBookingSlot] = useState<string>("");
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => {
    const getData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);

      // Get profile
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(profile);

      if (profile.role !== 'patient') {
        // Redirect based on role
        if (profile.role === 'doctor') {
          router.push('/doctor');
        }
        return;
      }

      // Get doctors
      const { data: doctors } = await supabase.from('doctors').select('*');
      setDoctors(doctors || []);

      // Get appointments
      const { data: appointments } = await supabase
        .from('appointments')
        .select('*, doctors(*)')
        .eq('patient_id', user.id);
      setAppointments(appointments || []);

      // Get live queue for today's appointments
      const today = new Date().toISOString().split('T')[0];
      const { data: queue } = await supabase
        .from('live_queue')
        .select('*')
        .eq('appointment_id', appointments?.find(a => a.appointment_date === today)?.id)
        .single();
      setLiveQueue(queue);

      // Get medical history
      const { data: history } = await supabase
        .from('medical_history')
        .select('*')
        .eq('patient_id', user.id);
      setMedicalHistory(history || []);
    };
    getData();
  }, [router]);

  const handleBookAppointment = async () => {
    if (!bookingDoctor || !bookingDate || !bookingSlot) return;

    setIsBooking(true);
    try {
      const { error } = await supabase
        .from('appointments')
        .insert({
          patient_id: user.id,
          doctor_id: bookingDoctor,
          appointment_date: bookingDate,
          slot_time: bookingSlot,
          status: 'pending',
        });
      if (error) throw error;
      alert('Appointment booked successfully!');
      // Refresh appointments
      const { data: appointments } = await supabase
        .from('appointments')
        .select('*, doctors(*)')
        .eq('patient_id', user.id);
      setAppointments(appointments || []);
      setBookingDoctor("");
      setBookingDate("");
      setBookingSlot("");
    } catch (err) {
      alert('Error booking appointment');
    } finally {
      setIsBooking(false);
    }
  };

  const downloadReport = (report: MedicalHistory) => {
    const data = `Diagnosis: ${report.diagnosis}\nSymptoms: ${report.symptoms}\nMedicines: ${report.medicines}\nNotes: ${report.notes}\nDate: ${report.created_at}`;
    const blob = new Blob([data], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medical_report_${report.id}.txt`;
    a.click();
  };

  if (!profile) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-8">Patient Dashboard</h1>

      {/* Doctors List */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Doctors</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {doctors.map((doctor) => (
              <div key={doctor.id} className="border p-4 rounded">
                <h3 className="font-bold">{doctor.specialization}</h3>
                <p>Hospital: {doctor.hospital_name}</p>
                <p>Experience: {doctor.experience_years} years</p>
                <p>Fee: ${doctor.consultation_fee}</p>
                <Button onClick={() => setBookingDoctor(doctor.id)} className="mt-2">
                  Book Appointment
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Book Appointment */}
      {bookingDoctor && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Book Appointment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="slot">Slot</Label>
                <Select onValueChange={setBookingSlot}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select slot" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="9:00 AM">9:00 AM</SelectItem>
                    <SelectItem value="10:00 AM">10:00 AM</SelectItem>
                    <SelectItem value="11:00 AM">11:00 AM</SelectItem>
                    <SelectItem value="2:00 PM">2:00 PM</SelectItem>
                    <SelectItem value="3:00 PM">3:00 PM</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleBookAppointment} disabled={isBooking}>
                {isBooking && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Book
              </Button>
              <Button variant="outline" onClick={() => setBookingDoctor("")}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* My Appointments */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>My Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          {appointments.map((appointment) => (
            <div key={appointment.id} className="border p-4 rounded mb-4">
              <p>Doctor: {appointment.doctors.specialization}</p>
              <p>Date: {appointment.appointment_date}</p>
              <p>Slot: {appointment.slot_time}</p>
              <p>Status: {appointment.status}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Live Queue */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Live Queue</CardTitle>
        </CardHeader>
        <CardContent>
          {liveQueue ? (
            <p>Your queue number: {liveQueue.queue_number} - Status: {liveQueue.status}</p>
          ) : (
            <p>No active queue</p>
          )}
        </CardContent>
      </Card>

      {/* Medical History */}
      <Card>
        <CardHeader>
          <CardTitle>Medical History</CardTitle>
        </CardHeader>
        <CardContent>
          {medicalHistory.map((report) => (
            <div key={report.id} className="border p-4 rounded mb-4">
              <p>Diagnosis: {report.diagnosis}</p>
              <p>Symptoms: {report.symptoms}</p>
              <p>Medicines: {report.medicines}</p>
              <p>Notes: {report.notes}</p>
              <p>Date: {report.created_at}</p>
              <Button onClick={() => downloadReport(report)} variant="outline">
                Download
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;
