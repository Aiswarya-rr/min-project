import supabase from '@/lib/supabase';

interface ProfileData {
  full_name: string;
  email: string;
  role: string;
  phone: string;
  gender: string;
  dob: string;
}

class PatientService {
  async getProfile(userId: string): Promise<ProfileData | null> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, email, role, phone, gender, dob')
        .eq('id', userId)
        .single();

      if (error) {
        console.error("Error fetching profile:", error);
        return null;
      }

      return data as ProfileData;
    } catch (error) {
      console.error("Unexpected error in getProfile:", error);
      return null;
    }
  }

  async updateProfile(userId: string, profileData: Partial<ProfileData>): Promise<void> {
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: userId,
          ...profileData,
        });

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      throw error;
    }
  }
}

export const patientService = new PatientService();