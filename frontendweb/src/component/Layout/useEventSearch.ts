import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

interface Event {
  id: number;
  judul_kegiatan: string;
  deskripsi_kegiatan: string;
  flyer_kegiatan?: string;
  waktu_mulai: string;
  waktu_berakhir: string;
  lokasi_kegiatan: string;
  nama_lokasi: string;
  kategori?: {
    nama_kategori: string;
  };
}

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

export const useEventSearch = () => {
  const [searchResults, setSearchResults] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 12
  });

  const searchEvents = async (query: string, page: number = 1) => {
    if (!query.trim()) {
      setSearchResults([]);
      setPagination({
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 12
      });
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`${API_URL}/kegiatan/search`, {
        params: {
          q: query.trim(),
          page: page,
          limit: 12
        }
      });
      
      const data = response.data;
      
      if (page === 1) {
        setSearchResults(data.data || []);
      } else {
        setSearchResults(prev => [...prev, ...(data.data || [])]);
      }
      
      setPagination(data.pagination || {
        currentPage: page,
        totalPages: 1,
        totalItems: data.data?.length || 0,
        itemsPerPage: 12
      });
    } catch (err: any) {
      console.error('Search error:', err);
      setError(err.response?.data?.message || 'Terjadi kesalahan saat mencari event');
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchResults([]);
    setError('');
    setPagination({
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      itemsPerPage: 12
    });
  };

  return {
    searchResults,
    loading,
    error,
    pagination,
    searchEvents,
    clearSearch
  };
};