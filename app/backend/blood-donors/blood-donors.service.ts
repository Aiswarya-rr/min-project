import supabase from '@/lib/supabase';

interface BloodDonorData {
  id: string;
  blood_group: string;
  city: string;
  last_donated: string;
  available: boolean;
  full_name: string;
  phone: string;
}

class BloodDonorService {
  async getDonors(): Promise<BloodDonorData[] | null> {
    try {
      const { data, error } = await supabase
        .from('blood_donors')
        .select(`
          id,
          blood_group,
          city,
          last_donated,
          available,
          profiles!inner(full_name, phone)
        `);

      console.log('Raw Supabase data:', data);

      if (error) {
        console.error("Error fetching donors:", error);
        return null;
      }

      return data.map(d => ({
        id: d.id,
        blood_group: d.blood_group,
        city: d.city,
        last_donated: d.last_donated,
        available: d.available,
        full_name: (d.profiles as any)?.full_name || 'Unknown',
        phone: (d.profiles as any)?.phone || '',
      })) as BloodDonorData[];
    } catch (error) {
      console.error("Unexpected error in getDonors:", error);
      return null;
    }
  }

  async getDonor(userId: string): Promise<BloodDonorData | null> {
    try {
      const { data, error } = await supabase
        .from('blood_donors')
        .select(`
          id,
          blood_group,
          city,
          last_donated,
          available,
          profiles!inner(full_name, phone)
        `)
        .eq('id', userId)
        .single();

      if (error) {
        // No need to log error here, as it's expected when user is not registered
        return null;
      }

      return {
        id: data.id,
        blood_group: data.blood_group,
        city: data.city,
        last_donated: data.last_donated,
        available: data.available,
        full_name: (data.profiles as any)?.full_name || 'Unknown',
        phone: (data.profiles as any)?.phone || '',
      } as BloodDonorData;
    } catch (error) {
      console.error("Unexpected error in getDonor:", error);
      return null;
    }
  }

  async addDonor(userId: string, donorData: { blood_group: string; city: string; last_donated?: string; available?: boolean }): Promise<void> {
    try {
      const { error } = await supabase
        .from('blood_donors')
        .insert({
          id: userId,
          ...donorData,
        });

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error("Error adding donor:", error);
      throw error;
    }
  }

  async updateDonor(userId: string, donorData: Partial<{ blood_group: string; city: string; last_donated: string; available: boolean }>): Promise<void> {
    try {
      const { error } = await supabase
        .from('blood_donors')
        .update(donorData)
        .eq('id', userId);

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error("Error updating donor:", error);
      throw error;
    }
  }
}

export const bloodDonorService = new BloodDonorService();
