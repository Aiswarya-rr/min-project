"use client";

import { useState, useEffect } from "react";
import supabase from "@/lib/supabase";
import { AdminLayout } from "../_components/AdminLayout";
import { DataTable } from "../_components/DataTable";
import { AddEditModal } from "../_components/AddEditModal";
import { Button } from "@/components/ui/button";

interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: string;
  phone: string;
  gender: string;
}

const columns = [
  { key: "id", label: "ID" },
  { key: "full_name", label: "Full Name" },
  { key: "email", label: "Email" },
  { key: "role", label: "Role" },
  { key: "phone", label: "Phone" },
  { key: "gender", label: "Gender" },
];

const fields = [
  { key: "full_name", label: "Full Name", type: "text" },
  { key: "email", label: "Email", type: "email" },
  { key: "role", label: "Role", type: "text" },
  { key: "phone", label: "Phone", type: "text" },
  { key: "gender", label: "Gender", type: "text" },
];

export default function ProfilesPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Profile | null>(null);

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    const { data } = await supabase.from("profiles").select("*");
    setProfiles(data || []);
  };

  const handleEdit = (item: Profile) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("profiles").delete().eq("id", id);
    fetchProfiles();
  };

  const handleSave = async (data: any) => {
    if (editingItem) {
      await supabase.from("profiles").update(data).eq("id", editingItem.id);
    } else {
      await supabase.from("profiles").insert(data);
    }
    fetchProfiles();
    setEditingItem(null);
  };

  return (
    <AdminLayout>
      <div className="overflow-x-auto">
        <h1 className="text-2xl font-bold mb-4">Profiles</h1>
        <Button className="mb-4" onClick={() => { setEditingItem(null); setModalOpen(true); }}>Add New</Button>
        <DataTable columns={columns} data={profiles} onEdit={handleEdit} onDelete={handleDelete} />
        <AddEditModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
          initialData={editingItem}
          fields={fields}
        />
      </div>
    </AdminLayout>
  );
}
