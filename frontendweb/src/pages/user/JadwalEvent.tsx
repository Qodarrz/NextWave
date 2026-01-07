// pages/user/JadwalEvent.tsx
import React, { useState, useEffect } from "react";
import { EventList } from "../../component/Pages/JadwalEvent/EventList";
import { EventSkeleton } from "../../component/Pages/JadwalEvent/EventSkeleton";
import { ErrorState } from "../../component/Pages/JadwalEvent/ErrorState";
import { EmptyState } from "../../component/Pages/JadwalEvent/EmptyState";
import type { PendaftaranKegiatan, ApiResponse } from "../../component/Pages/JadwalEvent/types";

export const JadwalEvent: React.FC = () => {
  const [events, setEvents] = useState<PendaftaranKegiatan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/pendaftaran/my-registrations`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Gagal mengambil data jadwal");
        }

        const data: ApiResponse = await response.json();
        setEvents(data.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Terjadi kesalahan");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  if (loading) {
    return <EventSkeleton />;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  if (events.length === 0) {
    return <EmptyState />;
  }

  return <EventList events={events} />;
};

export default JadwalEvent;