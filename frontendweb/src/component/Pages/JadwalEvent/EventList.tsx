// component/Pages/JadwalEvent/EventList.tsx
import React from "react";
import type { PendaftaranKegiatan } from "./types";
import { EventCard } from "./EventCard";

interface EventListProps {
  events: PendaftaranKegiatan[];
}

export const EventList: React.FC<EventListProps> = ({ events }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-24 pb-12 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Jadwal Kegiatan Saya
          </h1>
          <p className="text-gray-600 text-lg">
            {events.length} kegiatan yang telah Anda daftar
          </p>
        </div>

        <div className="space-y-6">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </div>
    </div>
  );
};