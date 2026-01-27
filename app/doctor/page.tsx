"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import supabase from "@/lib/supabase";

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
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [patientName, setPatientName] = useState("");
  const [reportName, setReportName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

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

      // Fetch queue for this doctor
      const { data: queueData } = await supabase
        .from('live_queue')
        .select('*')
        .eq('doctor_id', user.id)
        .order('queue_number');
      setQueue(queueData || []);
    };
    getData();
  }, [router]);

  const handleNext = async () => {
    // Find current in_progress
    const current = queue.find(q => q.status === 'in_progress');
    if (current) {
      // Set to done
      await supabase.from('live_queue').update({ status: 'done' }).eq('id', current.id);
    }

    // Find next waiting
    const next = queue.find(q => q.status === 'waiting');
    if (next) {
      // Set to in_progress
      await supabase.from('live_queue').update({ status: 'in_progress' }).eq('id', next.id);
    }

    // Refresh queue
    const { data: queueData } = await supabase
      .from('live_queue')
      .select('*')
      .eq('doctor_id', user.id)
      .order('queue_number');
    setQueue(queueData || []);
  };

  const handleUpload = async () => {
    if (!patientName || !reportName || !file) {
      alert('Please fill all fields and select a file');
      return;
    }

    setUploading(true);
    try {
      console.log('Starting upload for patient:', patientName, 'report:', reportName);

      // Find patient by name
      const { data: patient, error: patientError } = await supabase
        .from('profiles')
        .select('id')
        .eq('full_name', patientName)
        .single();

      if (patientError) {
        console.log('Patient lookup error:', patientError);
        alert('Patient not found');
        return;
      }

      const patientId = patient.id;
      console.log('Found patient ID:', patientId);

      // Upload file to storage
      const fileName = `${Date.now()}-${file.name}`;
      console.log('Uploading file:', fileName);
      const { data, error } = await supabase.storage
        .from('medical-reports')
        .upload(fileName, file);

      if (error) {
        console.log('Storage upload error:', error);
        throw error;
      }

      console.log('Upload successful, getting public URL');

      // Get public URL and ensure it contains '/public'
      const { data: { publicUrl } } = supabase.storage
        .from('medical-reports')
        .getPublicUrl(fileName);
      const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const ensuredPublicUrl = publicUrl && publicUrl.includes('/storage/v1/object/public/')
        ? publicUrl
        : `${baseUrl}/storage/v1/object/public/medical-reports/${encodeURIComponent(fileName)}`;

      console.log('Public URL:', ensuredPublicUrl);

      // Insert record
      console.log('Inserting record into medical_reports');
      const { error: insertError } = await supabase.from('medical_reports').insert({
        patient_id: patientId,
        doctor_id: user.id,
        file_url: ensuredPublicUrl,
        report_name: reportName,
      });

      if (insertError) {
        console.log('Insert error:', insertError);
        throw insertError;
      }

      console.log('Upload and insert successful');
      alert('Report uploaded successfully!');
      setPatientName("");
      setReportName("");
      setFile(null);
    } catch (err) {
      console.log('Upload failed with error:', err);
      alert('Upload failed: ' + (err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  if (!profile) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-8">Doctor Dashboard</h1>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Live Queue</CardTitle>
        </CardHeader>
        <CardContent>
          {queue.length === 0 ? (
            <p>No patients in queue</p>
          ) : (
            <div className="space-y-2">
              {queue.map((item) => (
                <div key={item.id} className="border p-4 rounded flex justify-between items-center">
                  <div>
                    <p>Queue Number: {item.queue_number}</p>
                    <p>Status: {item.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Button onClick={handleNext} className="mt-4" disabled={queue.length === 0}>
            Next Patient
          </Button>
        </CardContent>
      </Card>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Upload Medical Report</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="patientName">Patient Name</Label>
              <Input
                id="patientName"
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Enter patient full name"
              />
            </div>
            <div>
              <Label htmlFor="reportName">Report Name</Label>
              <Input
                id="reportName"
                type="text"
                value={reportName}
                onChange={(e) => setReportName(e.target.value)}
                placeholder="Enter report name"
              />
            </div>
            <div>
              <Label htmlFor="file">Select File (PDF or Image)</Label>
              <Input
                id="file"
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </div>
            <Button onClick={handleUpload} disabled={uploading}>
              {uploading ? 'Uploading...' : 'Upload Report'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Doctor;
