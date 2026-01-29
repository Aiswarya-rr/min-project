import supabase from '@/lib/supabase';

interface SignUpData {
  email: string;
  password: string;
}

interface AuthResponse {
  user: any;
}

interface UserProfile {
  fullName: string | null;
  email: string | null;
}

export class AuthService {
  getCurrentUserEmail() {
    return supabase.auth.getUser().then(({ data, error }) => {
      if (error) {
        console.error("Error fetching user:", error);
        return null;
      }
      return data.user?.email || null;
    }).catch(error => {
      console.error("Unexpected error in getCurrentUserEmail:", error);
      return null;
    });
  }

  getCurrentUserId() {
    return supabase.auth.getUser().then(({ data, error }) => {
      if (error) {
        console.error("Error fetching user:", error);
        return null;
      }
      return data.user?.id || null;
    }).catch(error => {
      console.error("Unexpected error in getCurrentUserEmail:", error);
      return null;
    });
  }

  async getCurrentUserProfile(): Promise<UserProfile | null> {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error("Error fetching user:", authError);
        return null;
      }
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', user.id)
        .single();
      if (error) {
        console.error("Error fetching profile:", error);
        return null;
      }
      return { fullName: data.full_name, email: data.email };
    } catch (error) {
      console.error("Unexpected error in getCurrentUserProfile:", error);
      return null;
    }
  }

  async signUp(data: SignUpData): Promise<AuthResponse> {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      });

      if (authError) throw authError;

      return {
        user: authData.user,
      };
    } catch (error) {
      throw error;
    }
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      const user = data.user;
      if (user) {
        const { error: insertError } = await supabase
          .from('profiles')
          .upsert({ id: user.id, email: user.email });
        if (insertError) {
          console.error('Error inserting profile:', insertError);
        }
      }

      return {
        user
      };
    } catch (error) {
      throw error;
    }
  }

  async logout(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }
}