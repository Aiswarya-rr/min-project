"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import supabase from "@/lib/supabase";
import { bloodDonorService } from "@/app/backend/blood-donors/blood-donors.service";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function BloodDonorRegister() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    bloodGroup: "",
    city: "",
    lastDonated: "",
    available: false,
  });

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);

      // Check if already registered
      const existingDonor = await bloodDonorService.getDonor(user.id);
      if (existingDonor) {
        router.push('/blood-donors');
        return;
      }
    };
    getUser();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.bloodGroup || !formData.city) {
      alert('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      await bloodDonorService.addDonor(user.id, {
        blood_group: formData.bloodGroup,
        city: formData.city,
        last_donated: formData.lastDonated || undefined,
        available: formData.available,
      });

      alert('Registered as blood donor successfully!');
      router.push('/blood-donors');
    } catch (err) {
      alert('Error registering: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a2828] px-4 py-8">
      <Card className="w-full max-w-md shadow-xl border border-white/10 backdrop-blur-xl bg-[#0f3535]/95">
        <CardHeader>
          <CardTitle className="text-white">Register as Blood Donor</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="bloodGroup" className="text-white">Blood Group *</Label>
              <Select value={formData.bloodGroup} onValueChange={(value) => setFormData({ ...formData, bloodGroup: value })}>
                <SelectTrigger className="mt-2 bg-white/10 border-white/20 text-white">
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
              <Label htmlFor="city" className="text-white">City *</Label>
              <Input
                id="city"
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="Enter your city"
                required
                className="mt-2 bg-white/10 border-white/20 text-white placeholder:text-white/50"
              />
            </div>

            <div>
              <Label htmlFor="lastDonated" className="text-white">Last Donated Date (optional)</Label>
              <Input
                id="lastDonated"
                type="date"
                value={formData.lastDonated}
                onChange={(e) => setFormData({ ...formData, lastDonated: e.target.value })}
                className="mt-2 bg-white/10 border-white/20 text-white"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="available"
                checked={formData.available}
                onCheckedChange={(checked: boolean) => setFormData({ ...formData, available: checked })}
                className="data-[state=checked]:bg-red-500 data-[state=unchecked]:bg-gray-600"
              />
              <Label htmlFor="available" className="text-white">Available to donate now</Label>
            </div>

            <Button type="submit" disabled={loading} className="w-full bg-red-500 hover:bg-red-600 text-white">
              {loading ? 'Registering...' : 'Register'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
