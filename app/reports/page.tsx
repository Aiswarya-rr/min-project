"use client";

import { useState, useEffect } from 'react';
import { Download, Eye, FileText } from 'lucide-react';
import { Header } from '@/components/Header';
import { useRouter } from 'next/navigation';
import supabase from '@/lib/supabase';

interface MedicalReport {
  id: string;
  reportName: string;
  doctorName: string;
  date: string;
  fileUrl: string;
}

export default function MedicalReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<MedicalReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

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

      // Get user profile
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      const isDoctor = profile?.role === 'doctor';

      // Get medical reports - for doctors show uploaded reports, for patients show their reports
      const { data: reports } = await supabase
        .from('medical_reports')
        .select('*')
        .eq(isDoctor ? 'doctor_id' : 'patient_id', user.id);
      
      // Transform to match the UI interface
      const transformedReports = (reports || []).map(report => ({
        id: report.id,
        reportName: report.report_name,
        doctorName: isDoctor ? 'You' : 'Doctor', // For doctors, it's their uploads
        date: report.created_at,
        fileUrl: report.file_url,
      }));
      
      setReports(transformedReports);
      setLoading(false);
    };
    getData();
  }, [router]);

  const handleDownload = async (report: MedicalReport) => {
    try {
      const url = normalizePublicUrl(report.fileUrl);
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to download file');
      
      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = report.reportName || 'report';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      // Clean up the object URL
      URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Download failed:', error);
      // Fallback to opening in new tab
      window.open(normalizePublicUrl(report.fileUrl), '_blank');
    }
  };

  const handleView = (report: MedicalReport) => {
    const url = normalizePublicUrl(report.fileUrl);
    window.open(url, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a2828] via-[#0d3535] to-[#0a2828] flex items-center justify-center">
        <div className="text-white text-xl">Loading reports...</div>
      </div>
    );
  }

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
          <h1 className="text-5xl font-bold text-white mb-4">My Medical Reports</h1>
          <p className="text-white/60 text-lg">Access and download your medical reports</p>
        </div>

        {reports.length > 0 ? (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-white/5 border-b border-white/10">
                    <th className="px-6 py-4 text-left text-white/80 font-medium">Report Name</th>
                    <th className="px-6 py-4 text-left text-white/80 font-medium">Doctor Name</th>
                    <th className="px-6 py-4 text-left text-white/80 font-medium">Date</th>
                    <th className="px-6 py-4 text-center text-white/80 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report) => (
                    <tr
                      key={report.id}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center">
                            <FileText className="w-5 h-5 text-white" />
                          </div>
                          <span className="text-white font-medium">{report.reportName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-white/80">{report.doctorName}</td>
                      <td className="px-6 py-4 text-white/60">
                        {new Date(report.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => handleView(report)}
                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors group"
                            title="View Report"
                          >
                            <Eye className="w-5 h-5 text-white/80 group-hover:text-[#14b8a6] transition-colors" />
                          </button>
                          <button
                            onClick={() => handleDownload(report)}
                            className="p-2 rounded-lg bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] hover:shadow-lg hover:shadow-amber-500/30 transition-all"
                            title="Download Report"
                          >
                            <Download className="w-5 h-5 text-[#0a2828]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-all"
                >
                  <div className="flex items-start space-x-4 mb-4">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center flex-shrink-0">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-semibold mb-1">{report.reportName}</h3>
                      <p className="text-white/60 text-sm">{report.doctorName}</p>
                      <p className="text-white/40 text-xs mt-1">
                        {new Date(report.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleView(report)}
                      className="flex-1 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm font-medium transition-colors flex items-center justify-center space-x-2"
                    >
                      <Eye className="w-4 h-4" />
                      <span>View</span>
                    </button>
                    <button
                      onClick={() => handleDownload(report)}
                      className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] text-[#0a2828] text-sm font-medium hover:shadow-lg hover:shadow-amber-500/30 transition-all flex items-center justify-center space-x-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          // Empty State
          <div className="text-center py-20">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
              <FileText className="w-12 h-12 text-white/40" />
            </div>
            <h3 className="text-2xl font-semibold text-white mb-2">No reports uploaded yet</h3>
            <p className="text-white/60 mb-8">Your medical reports will appear here once uploaded by your doctor</p>
            <button className="px-8 py-3 rounded-xl bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] text-[#0a2828] font-semibold shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/40 hover:scale-105 transition-all duration-300">
              Book an Appointment
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
