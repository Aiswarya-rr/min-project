"use client";

import { useState, useEffect } from "react";
import supabase from "@/lib/supabase";
import { AdminLayout } from "../_components/AdminLayout";
import { DataTable } from "../_components/DataTable";
import { AddEditModal } from "../_components/AddEditModal";
import { Button } from "@/components/ui/button";

interface LiveQueueItem {
  id: string;
  doctor_id: string;
  appointment_id: string;
  queue_number: number;
  status: string;
}

const columns = [
  { key: "id", label: "ID" },
  { key: "doctor_id", label: "Doctor ID" },
  { key: "appointment_id", label: "Appointment ID" },
  { key: "queue_number", label: "Queue Number" },
  { key: "status", label: "Status" },
];

const fields = [
  { key: "doctor_id", label: "Doctor ID", type: "text" },
  { key: "appointment_id", label: "Appointment ID", type: "text" },
  { key: "queue_number", label: "Queue Number", type: "number" },
  { key: "status", label: "Status", type: "text" },
];

export default function LiveQueuePage() {
  const [liveQueue, setLiveQueue] = useState<LiveQueueItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<LiveQueueItem | null>(null);

  useEffect(() => {
    fetchLiveQueue();
  }, []);

  const fetchLiveQueue = async () => {
    const { data } = await supabase.from("live_queue").select("*");
    setLiveQueue(data || []);
  };

  const handleEdit = (item: LiveQueueItem) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("live_queue").delete().eq("id", id);
    fetchLiveQueue();
  };

  const handleSave = async (data: any) => {
    if (editingItem) {
      await supabase.from("live_queue").update(data).eq("id", editingItem.id);
    } else {
      await supabase.from("live_queue").insert(data);
    }
    fetchLiveQueue();
    setEditingItem(null);
  };

  return (
    <AdminLayout>
      <div className="overflow-x-auto">
        <h1 className="text-2xl font-bold mb-4">Live Queue</h1>
        <Button className="mb-4" onClick={() => { setEditingItem(null); setModalOpen(true); }}>Add New</Button>
        <DataTable columns={columns} data={liveQueue} onEdit={handleEdit} onDelete={handleDelete} />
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
