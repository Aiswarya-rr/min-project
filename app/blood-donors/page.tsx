"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import supabase from "@/lib/supabase";

interface DonorInfo {
  blood_group: string;
  city: string;
  last_donated: string | null;
  available: boolean;
}

export default function BloodDonors() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [donorInfo, setDonorInfo] = useState<DonorInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);

      const { data, error } = await supabase
        .from('blood_donors')
        .select('blood_group, city, last_donated, available')
        .eq('id', user.id)
        .single();

      if (error) {
        console.error(error);
        // If not found, perhaps not registered
      } else {
        setDonorInfo(data);
      }
      setLoading(false);
    };
    getData();
  }, [router]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!user) return <div>Please log in.</div>;

  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-8">My Blood Donor Profile</h1>

      {donorInfo ? (
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Donor Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p><strong>Blood Group:</strong> {donorInfo.blood_group}</p>
            <p><strong>City:</strong> {donorInfo.city}</p>
            <p><strong>Last Donated:</strong> {donorInfo.last_donated || 'Not specified'}</p>
            <p><strong>Available:</strong> {donorInfo.available ? 'Yes' : 'No'}</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Not Registered</CardTitle>
          </CardHeader>
          <CardContent>
            <p>You are not registered as a blood donor.</p>
            <Button onClick={() => router.push('/blood-donor/register')} className="mt-4">
              Register Now
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="mt-8">
        <Button onClick={() => router.push('/find-donors')} className="mr-4">
          Find Donors
        </Button>
        <Button onClick={() => router.push('/profile')} variant="outline">Back to Profile</Button>
      </div>
    </div>
  );
}
