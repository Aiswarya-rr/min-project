"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Chatbot from "@/components/Chatbot";

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-white to-slate-200 px-4 py-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Welcome to the Hospital App</h1>
        <p className="text-lg text-muted-foreground">Manage your health appointments easily.</p>
      </div>
      <div className="fixed top-4 right-4">
        <Button onClick={() => router.push('/profile')}>Profile</Button>
      </div>
      <Chatbot />
    </div>
  );
}
