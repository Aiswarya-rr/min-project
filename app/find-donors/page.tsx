"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import supabase from "@/lib/supabase";

interface Donor {
  id: string;
  blood_group: string;
  city: string;
  last_donated: string | null;
  available: boolean;
}

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function FindDonors() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useState({
    bloodGroup: "",
    city: "",
  });

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);
    };
    getUser();
  }, [router]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchParams.bloodGroup || !searchParams.city) {
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('blood_donors')
        .select('id, blood_group, city, last_donated, available')
        .eq('blood_group', searchParams.bloodGroup)
        .eq('city', searchParams.city)
        .eq('available', true);

      if (error) throw error;

      setDonors(data || []);
    } catch (err) {
      alert('Error searching donors: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="min-h-screen p-8 bg-gradient-to-br from-slate-100 via-white to-slate-200">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Find Blood Donors</h1>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Search for Donors</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="bloodGroup">Blood Group *</Label>
                  <Select value={searchParams.bloodGroup} onValueChange={(value) => setSearchParams({ ...searchParams, bloodGroup: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select blood group" />
                    </SelectTrigger>
                    <SelectContent>
                      {bloodGroups.map((group) => (
                        <SelectItem key={group} value={group}>{group}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    type="text"
                    value={searchParams.city}
                    onChange={(e) => setSearchParams({ ...searchParams, city: e.target.value })}
                    placeholder="Enter city"
                    required
                  />
                </div>
              </div>

              <Button type="submit" disabled={loading}>
                {loading ? 'Searching...' : 'Search Donors'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {donors.map((donor) => (
            <Card key={donor.id}>
              <CardHeader>
                <CardTitle className="text-lg">Blood Group: {donor.blood_group}</CardTitle>
              </CardHeader>
              <CardContent>
                <p><strong>City:</strong> {donor.city}</p>
                <p><strong>Last Donated:</strong> {donor.last_donated ? new Date(donor.last_donated).toLocaleDateString() : 'Not specified'}</p>
                <p><strong>Available:</strong> {donor.available ? 'Yes' : 'No'}</p>
                {/* Note: In a real app, you'd want to show contact info or a way to contact the donor, but for privacy, maybe not directly */}
                <p className="text-sm text-gray-600 mt-2">Contact information available upon request.</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {donors.length === 0 && !loading && (
          <p className="text-center text-gray-500 mt-8">No donors found matching your criteria.</p>
        )}

        <div className="mt-8">
          <Button onClick={() => router.push('/blood-donors')} variant="outline">
            View My Donor Profile
          </Button>
          <Button onClick={() => router.push('/blood-donor/register')} variant="outline" className="ml-4 cursor-pointer">
            Register as Donor
          </Button>
        </div>
      </div>
    </div>
  );
}
