/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import poster from '../../assets/poster.png';
import EventCard from '../../component/Pages/Event/EventCard';
import ToTop from '../../component/Pages/ToTop.js';

interface Kategori {
  id: number;
  nama_kategori: string;
  slug: string;
  kategori_logo: string | null;
  created_at: string;
  updated_at: string;
  kegiatan: { id: number }[];
}

interface EventData {
  id: number;
  kategori_id: number;
  judul_kegiatan: string;
  deskripsi_kegiatan: string;
  lokasi_kegiatan: string;
  nama_lokasi: string;
  flyer_kegiatan: string;
  waktu_mulai: string;
  waktu_berakhir: string;
  batas_pendaftaran: string;
  has_certificate: boolean;
  status: string;
  created_by: number;
  created_at: string;
  updated_at: string;
  kategori: Kategori;
}

interface ApiResponse {
  data: EventData[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

interface CategoryApiResponse {
  data: Kategori[];
}

interface RegistrationResponse {
  message: string;
  data?: unknown;
}

const getToken = (): string | null => {
  try {
    return localStorage.getItem('token');
  } catch (err) {
    console.error("Failed to get token:", err);
    return null;
  }
};




const EventPage: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [events, setEvents] = useState<EventData[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<EventData[]>([]);
  const [categories, setCategories] = useState<Kategori[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [registeredEvents, setRegisteredEvents] = useState<number[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  // Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/kategori`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: CategoryApiResponse = await response.json();
        setCategories(data.data);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };

    fetchCategories();
  }, []);

  // Fetch user's registered events
  useEffect(() => {
    const fetchRegisteredEvents = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const response = await fetch(`${import.meta.env.VITE_API_URL}/pendaftaran/my-registrations`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setRegisteredEvents(data.data.map((reg: any) => reg.kegiatan_id));
        }
      } catch (err) {
        console.error('Failed to fetch registered events:', err);
      }
    };

    fetchRegisteredEvents();
  }, []);

  const fetchEvents = async (pageNumber: number = 1) => {
    try {
      setLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/kegiatan?page=${pageNumber}&limit=10`,

      );

      if (!response.ok) {
        throw new Error(`Gagal memuat data (status: ${response.status})`);
      }

      const data: ApiResponse = await response.json();

      const now = new Date();
      const openEvents = data.data.filter(event => {
        const registrationDeadline = new Date(event.batas_pendaftaran);
        return now < registrationDeadline;
      });

      setEvents(prevEvents => {
        const updatedEvents = pageNumber === 1
          ? openEvents
          : [...prevEvents, ...openEvents];
        setFilteredEvents(updatedEvents);
        return updatedEvents;
      });

      setHasMore(pageNumber < data.pagination.totalPages);

    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Terjadi kesalahan tak terduga.";
      setError(message);
      console.error("Failed to fetch events:", err);
    } finally {
      setLoading(false);
    }
  };




  useEffect(() => {
    fetchEvents(1);
  }, []);

  const loadMore = () => {
    const nextPage = page + 1;
    fetchEvents(nextPage);
    setPage(nextPage);
  };

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);

    return () => {
      window.removeEventListener('resize', checkIsMobile);
    };
  }, []);

  const handleEventRegistration = async (eventId: number): Promise<boolean> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/login';
        return false;
      }

      const response = await fetch(`${import.meta.env.VITE_API_URL}/pendaftaran/daftar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ kegiatan_id: eventId })
      });

      const data: RegistrationResponse = await response.json();

      if (response.ok) {
        setRegisteredEvents(prev => [...prev, eventId]);
        return true;
      } else {
        alert(data.message || 'Pendaftaran gagal');
        return false;
      }
    } catch (err) {
      console.error('Registration error:', err);
      alert('Terjadi kesalahan saat mendaftar');
      return false;
    }
  };

  const categoryOptions = [
    { id: 'all', name: 'All Events' },
    ...categories.map(category => ({
      id: category.id.toString(),
      name: category.nama_kategori
    }))
  ];

  // Filter events based on active category
  useEffect(() => {
    if (activeFilter === 'all') {
      setFilteredEvents(events);
    } else {
      setFilteredEvents(events.filter(event => event.kategori_id.toString() === activeFilter));
    }
  }, [activeFilter, events]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getMonthDay = (dateString: string) => {
    const date = new Date(dateString);
    return {
      month: date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
      day: date.getDate()
    };
  };

  if (loading && !hasSearched) {
    return (
      <div className="min-h-screen max-w-7xl mx-auto py-8 pt-20 md:mt-1 px-4 md:px-6">
        {/* Featured Section Skeleton */}
        <section className="mb-12 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 animate-pulse">
          {/* Main featured - spans 2 columns on desktop */}
          <div className="md:col-span-2">
            <div className="h-48 sm:h-56 md:h-80 lg:h-86 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
          </div>

          {/* Side events - 2 smaller cards */}
          <div className="flex flex-col gap-4 md:gap-6">
            <div className="h-32 sm:h-36 md:h-40 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
            <div className="h-32 sm:h-36 md:h-40 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
          </div>
        </section>

        {/* Category Filter Skeleton */}
        <section className="mb-10">
          <div className="flex overflow-x-auto space-x-3 pb-2 scrollbar-hide">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="flex-shrink-0 px-6 sm:px-8 py-3 bg-gray-200 dark:bg-gray-700 rounded-full"
              ></div>
            ))}
          </div>
        </section>

        {/* Events Grid Skeleton */}
        <section className="mb-16">
          {/* Title skeleton */}
          <div className="flex items-center mb-6">
            <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            <div className="ml-3 h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
          </div>

          {/* Events grid - responsive columns */}
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 dark:border-gray-800 dark:bg-white/[0.03] animate-pulse"
              >
                {/* Image skeleton */}
                <div className="w-full h-36 sm:h-40 md:h-44 bg-gray-200 dark:bg-gray-700 rounded-xl mb-4"></div>

                {/* Content skeleton */}
                <div className="space-y-3">
                  {/* Category badge */}
                  <div className="h-5 w-20 bg-gray-200 dark:bg-gray-700 rounded-full"></div>

                  {/* Title */}
                  <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-4/5"></div>
                  <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/5"></div>

                  {/* Date and location */}
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>

                  {/* Button */}
                  <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-lg mt-4"></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Load More Button Skeleton */}
        <div className="flex justify-center mb-12">
          <div className="h-12 w-40 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
        </div>
      </div>
    );
  }


  if (error) {
    return (
      <div className="min-h-screen max-w-7xl mx-auto py-8 pt-20 md:mt-1 px-4 md:px-6 flex justify-center items-center">
        <div className="text-red-600 text-lg">Error: {error}</div>
      </div>
    );
  }
  return (
    <div className="min-h-screen max-w-7xl mx-auto py-8 pt-20 md:mt-1 px-4 md:px-6">
      {/* Featured events carousel - using first 3 events from API */}
      {isMobile ? (
        <section className="mb-2 relative">
          <div className="overflow-x-auto flex space-x-5 pb-4 snap-x snap-mandatory scrollbar-hide">
            {events.slice(0, 3).map((event) => {
              const { month, day } = getMonthDay(event.waktu_mulai);
              return (
                <Link
                  key={event.id}
                  to={`/event/${event.id}`}
                  className="snap-start flex-shrink-0 w-[92vw] rounded-2xl overflow-hidden shadow-lg h-64 relative group cursor-pointer"
                >
                  <img
                    src={event.flyer_kegiatan || poster}
                    alt={event.judul_kegiatan}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = poster; // fallback image
                    }}
                  />

                  {/* Date badge */}
                  <div className="absolute top-4 right-4 w-12 h-12 bg-white rounded-full shadow-md flex flex-col items-center justify-center">
                    <span className="text-xs font-bold text-gray-800">{month}</span>
                    <span className="text-lg font-bold text-gray-800">{day}</span>
                  </div>

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-5">
                    <div>
                      <span className="bg-[#4B3483] text-white text-xs font-bold px-3 py-1 rounded-full mb-2 inline-block">
                        {event.kategori.nama_kategori}
                      </span>
                      <h3 className="text-white text-xl font-bold">{event.judul_kegiatan}</h3>
                      <p className="text-gray-200 text-sm">
                        {formatDate(event.waktu_mulai)} • {event.nama_lokasi}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : (

        <section className="mb-12 grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
          {/* Main featured event */}
          {events.length > 0 && (() => {
            const event = events[0];
            const { month, day } = getMonthDay(event.waktu_mulai);
            return (
              <Link
                to={`/event/${event.id}`}
                className="md:col-span-2 rounded-2xl overflow-hidden shadow-lg h-64 md:h-86 relative group"
              >
                <img
                  src={event.flyer_kegiatan || poster}
                  alt={event.judul_kegiatan}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = poster;
                  }}
                />

                {/* Date badge */}
                <div className="absolute top-4 right-4 w-12 h-12 bg-white rounded-full shadow-md flex flex-col items-center justify-center">
                  <span className="text-xs font-bold text-gray-800">{month}</span>
                  <span className="text-lg font-bold text-gray-800">{day}</span>
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-5">
                  <div>
                    <span className="bg-[#4B3483] text-white text-xs font-bold px-3 py-1 rounded-full mb-2 inline-block">
                      {event.kategori.nama_kategori}
                    </span>
                    <h3 className="text-white text-xl font-bold">{event.judul_kegiatan}</h3>
                    <p className="text-gray-200 text-sm">
                      {formatDate(event.waktu_mulai)} • {event.nama_lokasi}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })()}

          {/* Side events */}
          <div className="flex flex-col gap-5 md:gap-6">
            {events.slice(1, 3).map((event) => {
              const { month, day } = getMonthDay(event.waktu_mulai);
              return (
                <Link
                  key={event.id}
                  to={`/event/${event.id}`}
                  className="rounded-2xl overflow-hidden shadow-lg h-36 md:h-40 relative group"
                >
                  <img
                    src={event.flyer_kegiatan || poster}
                    alt={event.judul_kegiatan}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = poster;
                    }}
                  />

                  {/* Date badge */}
                  <div className="absolute top-3 right-3 w-10 h-10 bg-white rounded-full shadow-md flex flex-col items-center justify-center">
                    <span className="text-[10px] font-bold text-gray-800">{month}</span>
                    <span className="text-sm font-bold text-gray-800">{day}</span>
                  </div>

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-4">
                    <div>
                      <h3 className="text-white text-md font-bold">{event.judul_kegiatan}</h3>
                      <p className="text-gray-200 text-xs">{formatDate(event.waktu_mulai)}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
      {hasSearched && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {filteredEvents.length > 0
              ? `Found ${filteredEvents.length} event(s)`
              : `No events found`}
          </h2>
        </div>
      )}

      <section className="mb-10 relative">
        <div className="hidden md:flex space-x-3 pb-2">
          {categoryOptions.map(category => (
            <button
              key={category.id}
              onClick={() => {
                setActiveFilter(category.id);
                setHasSearched(false);
              }}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${activeFilter === category.id
                ? 'bg-[#4B3483] text-white shadow-md transform -translate-y-1'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="md:hidden relative">
          <div
            ref={scrollContainerRef}
            className="flex space-x-3 overflow-x-auto scrollbar-hide scroll-smooth py-2"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {categoryOptions.map(category => (
              <button
                key={category.id}
                onClick={() => {
                  setActiveFilter(category.id);
                  setHasSearched(false);
                }}
                className={`flex-shrink-0 px-5 py-2 rounded-full text-sm font-medium transition-all ${activeFilter === category.id
                  ? 'bg-[#4B3483] text-white shadow-md'
                  : 'bg-gray-100 text-gray-700'}`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          {hasSearched
            ? 'Search Results'
            : activeFilter === 'all'
              ? 'All Events'
              : categoryOptions.find(c => c.id === activeFilter)?.name}
          <span className="text-[#4B3483] text-sm ml-2 bg-purple-100 px-2 py-1 rounded-full">
            {filteredEvents.length} Total
          </span>
        </h2>

        {filteredEvents.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              {hasSearched ? 'No events found for your search.' : 'No events found in this category.'}
            </p>
          </div>
        ) : isMobile ? (
          <div className="flex flex-col space-y-6">
            {Array.from(
              { length: Math.ceil(filteredEvents.length / 5) },
              (_, rowIndex) => (
                <div
                  key={rowIndex}
                  className="flex space-x-4 overflow-x-auto scrollbar-hide pb-4 snap-x snap-mandatory"
                >
                  {filteredEvents
                    .slice(rowIndex * 5, (rowIndex + 1) * 5)
                    .map((event) => (
                      <div
                        key={event.id}
                        className="snap-start flex-shrink-0 w-[calc(100vw/2.2)]"
                      >
                        <EventCard
                          event={event}
                          onRegister={handleEventRegistration}
                          isRegistered={registeredEvents.includes(event.id)} isUserLoggedIn={!!getToken()}
                        />
                      </div>
                    ))}
                </div>
              )
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onRegister={handleEventRegistration}
                isRegistered={registeredEvents.includes(event.id)} isUserLoggedIn={!!getToken()}
              />
            ))}
          </div>
        )}
      </section>

      {/* Only show Load More button if not in search mode */}
      {!hasSearched && (
        <div className="flex justify-center mb-12">
          {hasMore ? (
            <button
              onClick={loadMore}
              className="bg-white border border-gray-300 text-gray-700 font-medium py-3 px-8 rounded-full hover:bg-gray-50 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5"
            >
              Load More Events
            </button>
          ) : (
            <p className="text-gray-500">No more events available.</p>
          )}
        </div>
      )}

      <ToTop />
    </div>
  );
};

export default EventPage;