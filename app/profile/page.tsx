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
  id: string;
  doctor_id: string;
  appointment_id: string;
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

interface Report {
  id: string;
  patient_id: string;
  doctor_id: string;
  file_url: string;
  report_name: string;
  created_at: string;
}

const Profile = () => {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [liveQueue, setLiveQueue] = useState<any>(null);
  const [currentServing, setCurrentServing] = useState<number | null>(null);
  const [medicalHistory, setMedicalHistory] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [bookingDoctor, setBookingDoctor] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingSlot, setBookingSlot] = useState("");
  const [isBooking, setIsBooking] = useState(false);

  const normalizePublicUrl = (url: string) => {
    if (!url) return url;
    if (url.includes('/storage/v1/object/public/')) return url;
    const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    // Handle both full URLs missing '/public' and relative paths
    try {
      const u = new URL(url);
      // If it's a full URL but missing '/public', rebuild
      if (u.pathname.includes('/storage/v1/object/medical-reports/')) {
        const path = u.pathname.split('/storage/v1/object/')[1];
        return `${baseUrl}/storage/v1/object/public/${path}`;
      }
    } catch {
      // Not a full URL; treat as object path
      return `${baseUrl}/storage/v1/object/public/medical-reports/${encodeURIComponent(url)}`;
    }
    return url;
  };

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

      // Get current serving for the doctor's queue
      if (queue) {
        const { data: current } = await supabase
          .from('live_queue')
          .select('queue_number')
          .eq('doctor_id', queue.doctor_id)
          .eq('status', 'in_progress')
          .single();
        setCurrentServing(current?.queue_number || null);
      }

      // Get medical history
      const { data: history } = await supabase
        .from('medical_history')
        .select('*')
        .eq('patient_id', user.id);
      setMedicalHistory(history || []);

      // Get medical reports
      const { data: reports } = await supabase
        .from('medical_reports')
        .select('*')
        .eq('patient_id', user.id);
      setReports(reports || []);
    };
    getData();
  }, [router]);

  const handleBookAppointment = async () => {
    if (!bookingDoctor || !bookingDate || !bookingSlot) return;

    setIsBooking(true);
    try {
      // Insert appointment and get the id
      const { data: appointmentData, error } = await supabase
        .from('appointments')
        .insert({
          patient_id: user.id,
          doctor_id: bookingDoctor,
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
        .eq('doctor_id', bookingDoctor)
        .order('queue_number', { ascending: false })
        .limit(1);
      const queueNumber = (maxQueue?.[0]?.queue_number || 0) + 1;

      // Insert queue token
      const { error: queueError } = await supabase
        .from('live_queue')
        .insert({
          appointment_id: appointmentData.id,
          doctor_id: bookingDoctor,
          queue_number: queueNumber,
          status: 'waiting',
        });
      if (queueError) throw queueError;

      alert('Appointment booked successfully!');

      // Refresh appointments
      const { data: appointments } = await supabase
        .from('appointments')
        .select('*, doctors(*)')
        .eq('patient_id', user.id);
      setAppointments(appointments || []);

      // Update live queue if booking for today
      const today = new Date().toISOString().split('T')[0];
      if (bookingDate === today) {
        setLiveQueue({
          id: appointmentData.id,
          doctor_id: bookingDoctor,
          appointment_id: appointmentData.id,
          queue_number: queueNumber,
          status: 'waiting'
        });
      }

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
            <>
              <p>Your queue number: {liveQueue.queue_number} - Status: {liveQueue.status}</p>
              <p>Current serving: {currentServing || 'None'}</p>
            </>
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

      {/* Medical Reports */}
      <Card>
        <CardHeader>
          <CardTitle>Medical Reports</CardTitle>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <p>No reports available</p>
          ) : (
            <div className="space-y-2">
              {reports.map((report) => (
                <div key={report.id} className="border p-4 rounded">
                  <p><strong>Name:</strong> {report.report_name}</p>
                  <p><strong>Date:</strong> {new Date(report.created_at).toLocaleDateString()}</p>
                  <Button onClick={() => window.open(normalizePublicUrl(report.file_url), '_blank')} variant="outline">
                    View/Download
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;
