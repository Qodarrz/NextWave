import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    MessageCircle,
    User,
    AlertCircle,
} from 'lucide-react';

// Interfaces (tetap sama)
interface User {
    id: number;
    nama_lengkap: string;
    avatar_url: string | null;
}


interface CommentLike {
    id?: number;
    user_id?: number;
}

interface Comment {
    id: number;
    post_id: number;
    user_id: number;
    parent_id: number | null;
    depth: number;
    content: string;
    like_count: number;
    status: string;
    created_at: string;
    updated_at: string;
    user: User;
    images: CommentImage[];
    likes: CommentLike[];
    replies: Comment[];
}

// Interfaces (di KomunitasDetail.tsx)
interface PostImage {
    id: number;
    image_url: string; // Ubah dari 'url' menjadi 'image_url'
    image_thumbnail_url?: string;
    image_order?: number;
}

interface CommentImage {
    id: number;
    image_url: string; // Ubah dari 'url' menjadi 'image_url'
    image_thumbnail_url?: string;
}

interface PostLike {
    id?: number;
    user_id?: number;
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
    likes: PostLike[];
}

interface ApiResponse {
    success: boolean;
    data: Post;
}

interface AuthUser {
    id: number;
    nama_lengkap: string;
    avatar_url: string | null;
}

// Import komponen-komponen yang akan kita buat
import PostHeader from '../../component/Pages/KomunitasDetail/PostHeader';
import PostContent from '../../component/Pages/KomunitasDetail/PostContent';
import PostStats from '../../component/Pages/KomunitasDetail/PostStats';
import CommentForm from '../../component/Pages/KomunitasDetail/CommentForm';
import CommentList from '../../component/Pages/KomunitasDetail/CommentList';
import LoadingSkeleton from '../../component/Pages/KomunitasDetail/LoadingSkeleton';
import ErrorState from '../../component/Pages/KomunitasDetail/ErrorState';

const KomunitasDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [newComment, setNewComment] = useState<string>('');
    const [replyingTo, setReplyingTo] = useState<number | null>(null);
    const [replyContent, setReplyContent] = useState<string>('');
    const [commentImages, setCommentImages] = useState<File[]>([]);
    const [replyImages, setReplyImages] = useState<File[]>([]);
    const [submitting, setSubmitting] = useState<boolean>(false);
    const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
    const [likeLoading, setLikeLoading] = useState<boolean>(false);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5656/api';

    // Simulasi user yang login
    useEffect(() => {
        const user: AuthUser = {
            id: 999,
            nama_lengkap: 'Anda',
            avatar_url: null
        };
        setCurrentUser(user);
    }, []);

    useEffect(() => {
        if (id) {
            fetchPostDetail();
        }
    }, [id]);



    const fetchPostDetail = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/komunitas/posts/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error('Gagal mengambil data postingan');
            }

            const data: ApiResponse = await response.json();

            if (data.success) {
                setPost(data.data);
            } else {
                throw new Error('Response tidak sukses');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
        } finally {
            setLoading(false);
        }
    };

const handleAddComment = async () => {
    console.log('=== DEBUG ADD COMMENT ===');
    console.log('newComment:', newComment);
    console.log('post:', post);
    console.log('currentUser:', currentUser);
    console.log('commentImages:', commentImages);

    if (!newComment.trim() || !post || !currentUser) {
        console.log('Validation failed - missing required data');
        return;
    }

    setSubmitting(true);
    try {
        const token = localStorage.getItem('token');
        console.log('Token exists:', !!token);
        
        const formData = new FormData();
        formData.append('content', newComment);

        // Debug: cek content yang dikirim
        console.log('Content to send:', newComment);

        commentImages.forEach((file, index) => {
            formData.append('images', file);
            console.log(`Image ${index}:`, file.name, file.size, file.type);
        });

        // Debug: log semua formData entries
        console.log('FormData entries:');
        for (let [key, value] of formData.entries()) {
            console.log(`  ${key}:`, value);
        }

        const response = await fetch(`${API_URL}/komunitas/comments/${post.id}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            body: formData,
        });

        console.log('Response status:', response.status);
        
        if (!response.ok) {
            // Coba baca response sebagai text dulu
            const errorText = await response.text();
            console.log('Raw error response:', errorText);
            
            try {
                // Coba parse sebagai JSON
                const errorData = JSON.parse(errorText);
                console.log('Parsed error data:', errorData);
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            } catch (parseError) {
                throw new Error(`HTTP error! status: ${response.status}. Message: ${errorText}`);
            }
        }

        const result = await response.json();
        console.log('Success response:', result);

        if (result.success) {
            await fetchPostDetail();
            setNewComment('');
            setCommentImages([]);
            console.log('Comment added successfully');
        } else {
            throw new Error(result.message || 'Gagal menambahkan komentar');
        }
    } catch (err) {
        console.error('Error in handleAddComment:', err);
        setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
        setSubmitting(false);
    }
};

const handleAddReply = async (parentId: number) => {
    if (!replyContent.trim() || !post || !currentUser) return;

    setSubmitting(true);
    try {
        const token = localStorage.getItem('token');
        const formData = new FormData();
        formData.append('content', replyContent);
        formData.append('parent_id', parentId.toString()); // Kirim parent_id sebagai form data

        replyImages.forEach((file, index) => {
            formData.append('images', file);
        });

        // Gunakan endpoint yang sama
        const response = await fetch(`${API_URL}/komunitas/comments/${post.id}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            body: formData,
        });

        if (!response.ok) {
            throw new Error('Gagal menambahkan balasan');
        }

        const result = await response.json();

        if (result.success) {
            await fetchPostDetail();
            setReplyContent('');
            setReplyImages([]);
            setReplyingTo(null);
        } else {
            throw new Error(result.message || 'Gagal menambahkan balasan');
        }
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
        setSubmitting(false);
    }
};
    // Perbaiki fungsi isPostLiked
const isPostLiked = () => {
    if (!post || !currentUser) return false;
    
    // Pastikan post.likes ada dan berisi array
    return post.likes && post.likes.some(like => like.user_id === currentUser.id);
};

// Perbaiki fungsi isCommentLiked
const isCommentLiked = (likes: CommentLike[]) => {
    if (!currentUser || !likes) return false;
    return likes.some(like => like.user_id === currentUser.id);
};

// Perbaiki handleLikePost
const handleLikePost = async () => {
    if (!post || !currentUser || likeLoading) return;

    setLikeLoading(true);
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/komunitas/posts/like`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ post_id: post.id }),
        });

        if (!response.ok) {
            throw new Error('Gagal like postingan');
        }

        const result = await response.json();
        console.log('Like response:', result);

        if (result.success) {
            // Update state langsung tanpa refresh
            setPost(prev => {
                if (!prev) return null;
                
                const isCurrentlyLiked = prev.likes.some(like => like.user_id === currentUser.id);
                const newLikeCount = isCurrentlyLiked ? prev.like_count - 1 : prev.like_count + 1;
                
                let newLikes;
                if (isCurrentlyLiked) {
                    newLikes = prev.likes.filter(like => like.user_id !== currentUser.id);
                } else {
                    newLikes = [...prev.likes, { user_id: currentUser.id }];
                }
                
                return {
                    ...prev,
                    like_count: newLikeCount,
                    likes: newLikes
                };
            });
        } else {
            throw new Error(result.message || 'Gagal like postingan');
        }
    } catch (err) {
        console.error('Error liking post:', err);
        setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
        setLikeLoading(false);
    }
};

// Perbaiki handleLikeComment
const handleLikeComment = async (commentId: number) => {
    if (!post || !currentUser) return;

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/komunitas/comments/like`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ comment_id: commentId }),
        });

        if (!response.ok) {
            throw new Error('Gagal like komentar');
        }

        const result = await response.json();
        console.log('Like comment response:', result);

        if (result.success) {
            // Update state langsung
            setPost(prev => {
                if (!prev) return null;
                
                const updatedComments = prev.comments.map(comment => {
                    if (comment.id === commentId) {
                        const isLiked = comment.likes.some(like => like.user_id === currentUser.id);
                        const newLikeCount = isLiked ? comment.like_count - 1 : comment.like_count + 1;
                        
                        let newLikes;
                        if (isLiked) {
                            newLikes = comment.likes.filter(like => like.user_id !== currentUser.id);
                        } else {
                            newLikes = [...comment.likes, { user_id: currentUser.id }];
                        }
                        
                        return {
                            ...comment,
                            like_count: newLikeCount,
                            likes: newLikes
                        };
                    }
                    
                    // Handle replies
                    if (comment.replies && comment.replies.length > 0) {
                        const updatedReplies = comment.replies.map(reply => {
                            if (reply.id === commentId) {
                                const isReplyLiked = reply.likes.some(like => like.user_id === currentUser.id);
                                const newReplyLikeCount = isReplyLiked ? reply.like_count - 1 : reply.like_count + 1;
                                
                                let newReplyLikes;
                                if (isReplyLiked) {
                                    newReplyLikes = reply.likes.filter(like => like.user_id !== currentUser.id);
                                } else {
                                    newReplyLikes = [...reply.likes, { user_id: currentUser.id }];
                                }
                                
                                return {
                                    ...reply,
                                    like_count: newReplyLikeCount,
                                    likes: newReplyLikes
                                };
                            }
                            return reply;
                        });
                        
                        return { ...comment, replies: updatedReplies };
                    }
                    
                    return comment;
                });
                
                return { ...prev, comments: updatedComments };
            });
        } else {
            throw new Error(result.message || 'Gagal like komentar');
        }
    } catch (err) {
        console.error('Error liking comment:', err);
        setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    }
};

// Hapus handleLikeReply yang terpisah, gunakan handleLikeComment untuk semua
    const handleImageUpload = (files: FileList, type: 'comment' | 'reply') => {
        const fileArray = Array.from(files);
        if (type === 'comment') {
            setCommentImages(prev => [...prev, ...fileArray]);
        } else {
            setReplyImages(prev => [...prev, ...fileArray]);
        }
    };

    const removeImage = (index: number, type: 'comment' | 'reply') => {
        if (type === 'comment') {
            setCommentImages(prev => prev.filter((_, i) => i !== index));
        } else {
            setReplyImages(prev => prev.filter((_, i) => i !== index));
        }
    };

    if (loading) {
        return <LoadingSkeleton />;
    }

    if (error) {
        return (
            <ErrorState
                error={error}
                onRetry={fetchPostDetail}
                onBack={() => navigate('/komunitas')}
            />
        );
    }

    if (!post) {
        return (
            <div className="max-w-4xl mx-auto p-4 bg-gray-50 min-h-screen mt-20 flex items-center justify-center">
                <div className="text-center bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-700 mb-2">Postingan tidak ditemukan</p>
                    <button
                        onClick={() => navigate('/komunitas')}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition duration-200 flex items-center space-x-2 mx-auto"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Komunitas</span>
                    </button>
                </div>
            </div>
        );
    }

    const parentComments = post.comments.filter(comment => comment.depth === 0);

    return (
        <div className="max-w-4xl mx-auto p-4 bg-gray-50 min-h-screen mt-20">
            {/* Back Button */}
            <button
                onClick={() => navigate('/komunitas')}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 mb-6 transition duration-200 group"
            >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                <span>Kembali ke Komunitas</span>
            </button>

            {/* Post Content */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                <PostHeader
                    user={post.user}
                    postType={post.post_type}
                    createdAt={post.created_at}
                />

                <PostContent
                    title={post.title}
                    content={post.content}
                    images={post.images}
                />

                <PostStats
                    viewCount={post.view_count}
                    commentCount={post.comment_count}
                    likeCount={post.like_count}
                    isLiked={isPostLiked()}
                    onLike={handleLikePost}
                    isLoading={likeLoading}
                />
            </div>

            {/* Comments Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
                    <MessageCircle className="w-5 h-5 text-purple-600" />
                    <span>Komentar ({post.comment_count})</span>
                </h2>

                {/* Add Comment Form */}
                <CommentForm
                    currentUser={currentUser}
                    comment={newComment}
                    onCommentChange={setNewComment}
                    images={commentImages}
                    onImageUpload={(files) => handleImageUpload(files, 'comment')}
                    onRemoveImage={(index) => removeImage(index, 'comment')}
                    onSubmit={handleAddComment}
                    submitting={submitting}
                />

                {/* Comments List */}
                <CommentList
                    comments={parentComments}
                    currentUser={currentUser}
                    replyingTo={replyingTo}
                    onSetReplyingTo={setReplyingTo}
                    replyContent={replyContent}
                    onReplyContentChange={setReplyContent}
                    replyImages={replyImages}
                    onReplyImageUpload={(files) => handleImageUpload(files, 'reply')}
                    onRemoveReplyImage={(index) => removeImage(index, 'reply')}
                    onAddReply={handleAddReply}
                    onLikeComment={handleLikeComment}
                    isCommentLiked={isCommentLiked}
                    submitting={submitting}
                />
            </div>
        </div>
    );
};

export default KomunitasDetail;