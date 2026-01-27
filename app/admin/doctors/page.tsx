"use client";

import { useState, useEffect } from "react";
import supabase from "@/lib/supabase";
import { AdminLayout } from "../_components/AdminLayout";
import { DataTable } from "../_components/DataTable";
import { AddEditModal } from "../_components/AddEditModal";
import { Button } from "@/components/ui/button";

interface Doctor {
  id: string;
  specialization: string;
  experience_years: number;
  hospital_name: string;
  consultation_fee: number;
}

const columns = [
  { key: "id", label: "ID" },
  { key: "specialization", label: "Specialization" },
  { key: "experience_years", label: "Experience" },
  { key: "hospital_name", label: "Hospital" },
  { key: "consultation_fee", label: "Fee" },
];

const fields = [
  { key: "specialization", label: "Specialization", type: "text" },
  { key: "experience_years", label: "Experience", type: "number" },
  { key: "hospital_name", label: "Hospital", type: "text" },
  { key: "consultation_fee", label: "Fee", type: "number" },
];

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Doctor | null>(null);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    const { data } = await supabase.from("doctors").select("*");
    setDoctors(data || []);
  };

  const handleEdit = (item: Doctor) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("doctors").delete().eq("id", id);
    fetchDoctors();
  };

  const handleSave = async (data: any) => {
    if (editingItem) {
      await supabase.from("doctors").update(data).eq("id", editingItem.id);
    } else {
      await supabase.from("doctors").insert(data);
    }
    fetchDoctors();
    setEditingItem(null);
  };

  return (
    <AdminLayout>
      <div className="overflow-x-auto">
        <h1 className="text-2xl font-bold mb-4">Doctors</h1>
        <Button className="mb-4" onClick={() => { setEditingItem(null); setModalOpen(true); }}>Add New</Button>
        <DataTable columns={columns} data={doctors} onEdit={handleEdit} onDelete={handleDelete} />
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
