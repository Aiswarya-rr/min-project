"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import supabase from "@/lib/supabase";

interface DoctorData {
  specialization: string;
  experience_years: string;
  hospital_name: string;
  consultation_fee: string;
}

const DoctorSetup = () => {
  const router = useRouter();
  const [formData, setFormData] = useState<DoctorData>({
    specialization: "",
    experience_years: "",
    hospital_name: "",
    consultation_fee: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
      } else {
        router.push('/login');
      }
    };
    getUser();
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (!formData.specialization) throw new Error("Specialization is required");
      if (!formData.experience_years) throw new Error("Experience years is required");
      if (!formData.hospital_name) throw new Error("Hospital name is required");
      if (!formData.consultation_fee) throw new Error("Consultation fee is required");

      if (!userId) throw new Error("User not authenticated");

      const { error: insertError } = await supabase
        .from('doctors')
        .insert({
          id: userId,
          specialization: formData.specialization,
          experience_years: parseInt(formData.experience_years),
          hospital_name: formData.hospital_name,
          consultation_fee: parseFloat(formData.consultation_fee),
        });

      if (insertError) throw insertError;

      router.push("/doctor");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  if (!userId) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-white to-slate-200 px-4 py-8">
      <Card className="w-full max-w-md shadow-xl border border-muted/30 animate-fade-in">
        <CardHeader className="text-center space-y-1">
          <CardTitle className="text-2xl font-semibold tracking-tight">
            Doctor Setup
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Please fill in your professional details
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="specialization">Specialization</Label>
              <Input
                id="specialization"
                name="specialization"
                type="text"
                placeholder="e.g., Cardiology"
                value={formData.specialization}
                onChange={handleChange}
                className="focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="experience_years">Experience Years</Label>
              <Input
                id="experience_years"
                name="experience_years"
                type="number"
                placeholder="e.g., 5"
                value={formData.experience_years}
                onChange={handleChange}
                className="focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hospital_name">Hospital Name</Label>
              <Input
                id="hospital_name"
                name="hospital_name"
                type="text"
                placeholder="e.g., City Hospital"
                value={formData.hospital_name}
                onChange={handleChange}
                className="focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="consultation_fee">Consultation Fee</Label>
              <Input
                id="consultation_fee"
                name="consultation_fee"
                type="number"
                step="0.01"
                placeholder="e.g., 100.00"
                value={formData.consultation_fee}
                onChange={handleChange}
                className="focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>

            <Button type="submit" className="w-full cursor-pointer" disabled={isLoading}>
              {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Complete Setup
            </Button>

            {error && (
              <p className="text-sm text-red-500 text-center">{error}</p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default DoctorSetup;
