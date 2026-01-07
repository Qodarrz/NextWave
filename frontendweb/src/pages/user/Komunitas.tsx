import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Interface untuk data
interface User {
    id: number;
    nama_lengkap: string;
    avatar_url: string | null;
}

interface Comment {
    id: number;
}

interface Like {
    id?: number;
    user_id?: number;
}

interface PostImage {
    id: number;
    image_url: string; // Diubah dari 'url'
    image_thumbnail_url: string; // Diubah dari 'alt_text'
    image_order: number;
}

interface Post {
    id: number;
    user_id: number;
    title: string;
    content: string;
    post_type: string;
    status: string;
    view_count: number;
    like_count: number;
    comment_count: number;
    created_at: string;
    updated_at: string;
    user: User;
    images: PostImage[];
    comments: Comment[];
    likes: Like[];
}

interface Pagination {
    current_page: number;
    total_pages: number;
    total_items: number;
    items_per_page: number;
}

interface ApiResponse {
    success: boolean;
    data: Post[];
    pagination: Pagination;
}

// Interface untuk create post
interface CreatePostData {
    title: string;
    content: string;
    post_type: string;
    images?: File[];
}

const Komunitas: React.FC = () => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [filterType, setFilterType] = useState<string>('all');
    const [sortBy, setSortBy] = useState<string>('newest');
    
    // State untuk create post modal
    const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
    const [createLoading, setCreateLoading] = useState<boolean>(false);
    const [createError, setCreateError] = useState<string | null>(null);
    const [formData, setFormData] = useState<CreatePostData>({
        title: '',
        content: '',
        post_type: 'thread',
        images: []
    });
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    
    const navigate = useNavigate();

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5656/api';

    useEffect(() => {
        fetchPosts();
    }, []);

    useEffect(() => {
        filterAndSortPosts();
    }, [posts, searchQuery, filterType, sortBy]);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_URL}/komunitas/posts/`);

            if (!response.ok) {
                throw new Error('Gagal mengambil data postingan');
            }

            const data: ApiResponse = await response.json();

            if (data.success) {
                setPosts(data.data);
                setFilteredPosts(data.data);
                setPagination(data.pagination);
            } else {
                throw new Error('Response tidak sukses');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
        } finally {
            setLoading(false);
        }
    };

    const filterAndSortPosts = () => {
        let filtered = [...posts];

        // Filter berdasarkan search query
        if (searchQuery) {
            filtered = filtered.filter(post =>
                post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                post.user.nama_lengkap.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Filter berdasarkan type
        if (filterType !== 'all') {
            filtered = filtered.filter(post => post.post_type === filterType);
        }

        // Sort posts
        switch (sortBy) {
            case 'newest':
                filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
                break;
            case 'oldest':
                filtered.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
                break;
            case 'most_likes':
                filtered.sort((a, b) => b.like_count - a.like_count);
                break;
            case 'most_comments':
                filtered.sort((a, b) => b.comment_count - a.comment_count);
                break;
            case 'most_views':
                filtered.sort((a, b) => b.view_count - a.view_count);
                break;
            default:
                break;
        }

        setFilteredPosts(filtered);
    };

    // Fungsi untuk create post
    const handleCreatePost = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreateLoading(true);
        setCreateError(null);

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('title', formData.title);
            formDataToSend.append('content', formData.content);
            formDataToSend.append('post_type', formData.post_type);

            // Append images if any
            if (formData.images) {
                formData.images.forEach((image) => {
                    formDataToSend.append('images', image);
                });
            }

            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/komunitas/posts/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: formDataToSend,
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Gagal membuat postingan');
            }

            // Reset form dan tutup modal
            setFormData({
                title: '',
                content: '',
                post_type: 'thread',
                images: []
            });
            setImagePreviews([]);
            setShowCreateModal(false);
            
            // Refresh posts list
            fetchPosts();
            
        } catch (err) {
            setCreateError(err instanceof Error ? err.message : 'Terjadi kesalahan');
        } finally {
            setCreateLoading(false);
        }
    };

    // Fungsi untuk handle image upload
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        const newImages = Array.from(files);
        setFormData(prev => ({
            ...prev,
            images: [...(prev.images || []), ...newImages]
        }));

        // Create preview URLs
        const newPreviews = newImages.map(file => URL.createObjectURL(file));
        setImagePreviews(prev => [...prev, ...newPreviews]);
    };

    // Fungsi untuk remove image
    const removeImage = (index: number) => {
        // Revoke object URL untuk menghindari memory leak
        URL.revokeObjectURL(imagePreviews[index]);
        
        setFormData(prev => ({
            ...prev,
            images: prev.images?.filter((_, i) => i !== index) || []
        }));
        setImagePreviews(prev => prev.filter((_, i) => i !== index));
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

        if (diffInHours < 1) {
            return 'Baru saja';
        } else if (diffInHours < 24) {
            return `${diffInHours} jam yang lalu`;
        } else {
            return date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });
        }
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const handlePostClick = (postId: number) => {
        navigate(`/komunitas/${postId}`);
    };

    const clearFilters = () => {
        setSearchQuery('');
        setFilterType('all');
        setSortBy('newest');
    };

    const getPostTypeColor = (type: string) => {
        switch (type) {
            case 'thread':
                return 'bg-[#E0E0FF] text-[#4B3483]';
            case 'question':
                return 'bg-green-100 text-green-800';
            case 'announcement':
                return 'bg-purple-100 text-purple-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getPostTypeLabel = (type: string) => {
        switch (type) {
            case 'thread':
                return 'Thread';
            case 'question':
                return 'Pertanyaan';
            case 'announcement':
                return 'Pengumuman';
            default:
                return type;
        }
    };

    // Skeleton Loading
    const PostSkeleton = () => (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-4 animate-pulse">
            <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
                <div className="space-y-2 flex-1">
                    <div className="h-4 bg-gray-300 rounded w-32"></div>
                    <div className="h-3 bg-gray-300 rounded w-20"></div>
                </div>
            </div>
            <div className="space-y-3 mb-4">
                <div className="h-5 bg-gray-300 rounded w-3/4"></div>
                <div className="h-4 bg-gray-300 rounded w-full"></div>
                <div className="h-4 bg-gray-300 rounded w-2/3"></div>
            </div>
            <div className="flex justify-between items-center">
                <div className="flex space-x-4">
                    <div className="h-4 bg-gray-300 rounded w-16"></div>
                    <div className="h-4 bg-gray-300 rounded w-20"></div>
                    <div className="h-4 bg-gray-300 rounded w-16"></div>
                </div>
            </div>
        </div>
    );

    // Create Post Modal
    const CreatePostModal = () => (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-900">Buat Postingan Baru</h2>
                    <button
                        onClick={() => {
                            setShowCreateModal(false);
                            // Clean up preview URLs
                            imagePreviews.forEach(url => URL.revokeObjectURL(url));
                        }}
                        className="text-gray-400 hover:text-gray-600 transition duration-200"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleCreatePost} className="p-6">
                    {createError && (
                        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                            {createError}
                        </div>
                    )}

                    <div className="space-y-4">
                        {/* Post Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tipe Postingan
                            </label>
                            <select
                                value={formData.post_type}
                                onChange={(e) => setFormData(prev => ({ ...prev, post_type: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4B3483] focus:border-transparent"
                                required
                            >
                                <option value="thread">Thread</option>
                                <option value="question">Pertanyaan</option>
                                <option value="announcement">Pengumuman</option>
                            </select>
                        </div>

                        {/* Title */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Judul
                            </label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                placeholder="Masukkan judul postingan..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4B3483] focus:border-transparent"
                                required
                            />
                        </div>

                        {/* Content */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Konten
                            </label>
                            <textarea
                                value={formData.content}
                                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                                placeholder="Tulis isi postingan Anda di sini..."
                                rows={6}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4B3483] focus:border-transparent resize-vertical"
                                required
                            />
                        </div>

                        {/* Image Upload */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Gambar (Opsional)
                            </label>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                                <input
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="hidden"
                                    id="image-upload"
                                />
                                <label
                                    htmlFor="image-upload"
                                    className="cursor-pointer flex flex-col items-center justify-center space-y-2"
                                >
                                    <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <span className="text-sm text-gray-600">
                                        Klik untuk upload gambar
                                    </span>
                                    <span className="text-xs text-gray-500">
                                        PNG, JPG, JPEG (Maks. 5MB per gambar)
                                    </span>
                                </label>
                            </div>

                            {/* Image Previews */}
                            {imagePreviews.length > 0 && (
                                <div className="mt-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Preview Gambar ({imagePreviews.length})
                                    </label>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {imagePreviews.map((preview, index) => (
                                            <div key={index} className="relative group">
                                                <img
                                                    src={preview}
                                                    alt={`Preview ${index + 1}`}
                                                    className="w-full h-32 object-cover rounded-lg border border-gray-300"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => removeImage(index)}
                                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600"
                                                >
                                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                    </svg>
                                                </button>
                                                <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-b-lg">
                                                    Gambar {index + 1}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={() => {
                                setShowCreateModal(false);
                                imagePreviews.forEach(url => URL.revokeObjectURL(url));
                            }}
                            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition duration-200"
                            disabled={createLoading}
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={createLoading}
                            className="px-6 py-2 bg-[#4B3483] text-white rounded-lg hover:bg-[#3a2763] transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                        >
                            {createLoading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    <span>Membuat...</span>
                                </>
                            ) : (
                                <span>Buat Postingan</span>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto p-4 bg-gray-50 min-h-screen mt-20">
                {[...Array(5)].map((_, index) => (
                    <PostSkeleton key={index} />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-4xl mx-auto p-4 bg-gray-50 min-h-screen mt-20 flex items-center justify-center">
                <div className="text-center bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <div className="text-red-500 text-4xl mb-4">⚠️</div>
                    <p className="text-gray-700 mb-2">Error: {error}</p>
                    <button
                        onClick={fetchPosts}
                        className="bg-[#4B3483] hover:bg-[#3a2763] text-white px-4 py-2 rounded-lg transition duration-200"
                    >
                        Coba Lagi
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto p-4 bg-gray-50 min-h-screen pt-25">
            {/* Header */}
            <div className="text-center mb-8">
                <h1 className="text-4xl md:text-5xl font-bold text-black mb-4">
                    Komunitas NextWave
                </h1>
                <div className="w-24 h-1 bg-black mx-auto mb-6"></div>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                    Bergabung dan berbagi dengan komunitas NextWave kita! Temukan postingan menarik,
                    berinteraksi dengan sesama anggota, dan jadilah bagian dari percakapan seru di
                    sini.
                </p>
            </div>

            {/* Action Bar dengan Create Button */}
            <div className="flex justify-between items-center mb-6">
                <div className="text-lg font-semibold text-gray-900">
                    Semua Postingan ({filteredPosts.length})
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-[#4B3483] hover:bg-[#3a2763] text-white px-6 py-3 rounded-lg transition duration-200 flex items-center space-x-2 shadow-sm"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Buat Postingan</span>
                </button>
            </div>

            {/* Search & Filter Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                {/* ... (search & filter section tetap sama) ... */}
                <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                    {/* Search Bar */}
                    <div className="flex-1 w-full lg:max-w-md">
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari postingan, konten, atau user..."
                                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-full leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                >
                                    <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Filter dan Sort */}
                    <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="block w-full sm:w-40 px-3 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#4B3483] focus:border-transparent"
                        >
                            <option value="all">Semua Tipe</option>
                            <option value="thread">Thread</option>
                            <option value="question">Pertanyaan</option>
                            <option value="announcement">Pengumuman</option>
                        </select>

                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="block w-full sm:w-40 px-3 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#4B3483] focus:border-transparent"
                        >
                            <option value="newest">Terbaru</option>
                            <option value="oldest">Terlama</option>
                            <option value="most_likes">Paling Disukai</option>
                            <option value="most_comments">Paling Dikomentari</option>
                            <option value="most_views">Paling Dilihat</option>
                        </select>

                        {(searchQuery || filterType !== 'all' || sortBy !== 'newest') && (
                            <button
                                onClick={clearFilters}
                                className="px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition duration-200 flex items-center justify-center space-x-2"
                            >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                <span>Reset</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Results Info */}
                <div className="mt-4 flex justify-between items-center">
                    <p className="text-sm text-gray-600">
                        Menampilkan <span className="font-semibold">{filteredPosts.length}</span> dari{' '}
                        <span className="font-semibold">{posts.length}</span> postingan
                    </p>
                    {(searchQuery || filterType !== 'all' || sortBy !== 'newest') && (
                        <button
                            onClick={clearFilters}
                            className="text-sm text-[#4B3483] hover:text-[#3a2763] transition duration-200"
                        >
                            Hapus semua filter
                        </button>
                    )}
                </div>
            </div>

            {/* Posts List */}
            {filteredPosts.length === 0 ? (
                <div className="text-center bg-white p-12 rounded-lg shadow-sm border border-gray-200">
                    <div className="text-6xl mb-4">🔍</div>
                    <p className="text-gray-600 text-lg mb-2">Tidak ada postingan yang ditemukan</p>
                    <p className="text-gray-500 mb-4">Coba ubah kata kunci pencarian atau filter yang digunakan</p>
                    <div className="space-x-4">
                        <button
                            onClick={clearFilters}
                            className="bg-[#4B3483] hover:bg-[#3a2763] text-white px-6 py-2 rounded-lg transition duration-200"
                        >
                            Tampilkan Semua Postingan
                        </button>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition duration-200"
                        >
                            Buat Postingan Pertama
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    {filteredPosts.map((post) => (
                        <div 
                            key={post.id} 
                            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200 cursor-pointer"
                            onClick={() => handlePostClick(post.id)}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center space-x-3">
                                    <div className="flex-shrink-0">
                                        {post.user.avatar_url ? (
                                            <img
                                                src={post.user.avatar_url}
                                                alt={post.user.nama_lengkap}
                                                className="w-10 h-10 rounded-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                                                {getInitials(post.user.nama_lengkap)}
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <div className="flex items-center space-x-2">
                                            <h3 className="text-sm font-semibold text-gray-900">
                                                {post.user.nama_lengkap}
                                            </h3>
                                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPostTypeColor(post.post_type)}`}>
                                                {getPostTypeLabel(post.post_type)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500">
                                            {formatDate(post.created_at)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="mb-4">
                                <h2 className="text-xl font-bold text-gray-900 mb-3 hover:text-blue-600 transition-colors">
                                    {post.title}
                                </h2>
                                <p className="text-gray-700 line-clamp-3 leading-relaxed">
                                    {post.content}
                                </p>
                            </div>

                            {post.images && post.images.length > 0 && (
                                <div className="mb-4">
                                    <div className="flex space-x-2 overflow-x-auto pb-2">
                                        {post.images.slice(0, 3).map((image, index) => (
                                            <div key={image.id} className="flex-shrink-0 relative">
                                                <img
                                                    src={image.image_url} 
                                                    alt={`Gambar postingan ${index + 1}`}
                                                    className="w-20 h-20 rounded-lg object-cover border border-gray-200"
                                                />
                                                {index === 2 && post.images.length > 3 && (
                                                    <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center text-white text-xs font-medium">
                                                        +{post.images.length - 3}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Stats */}
                            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                                <div className="flex space-x-6 text-sm text-gray-500">
                                    <span className="flex items-center space-x-1">
                                        <span>👍</span>
                                        <span>{post.like_count}</span>
                                    </span>
                                    <span className="flex items-center space-x-1">
                                        <span>💬</span>
                                        <span>{post.comment_count}</span>
                                    </span>
                                    <span className="flex items-center space-x-1">
                                        <span>👁️</span>
                                        <span>{post.view_count}</span>
                                    </span>
                                </div>
                                <div className="text-sm text-gray-500 hover:text-blue-600 transition-colors">
                                    Baca selengkapnya →
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination Info */}
            {pagination && pagination.total_pages > 1 && (
                <div className="text-center text-sm text-gray-500 mt-8">
                    Halaman {pagination.current_page} dari {pagination.total_pages}
                </div>
            )}

            {/* Create Post Modal */}
            {showCreateModal && <CreatePostModal />}
        </div>
    );
};

export default Komunitas;