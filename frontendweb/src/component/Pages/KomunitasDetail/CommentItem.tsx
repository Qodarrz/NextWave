import React from 'react';
import { Clock, ThumbsUp, Reply, Send, X, ImageIcon, Loader2 } from 'lucide-react';

interface User {
    id: number;
    nama_lengkap: string;
    avatar_url: string | null;
}

interface CommentImage {
    id: number;
    image_url: string; // Ubah dari 'url' menjadi 'image_url'
    image_thumbnail_url?: string;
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
    images: CommentImage[]; // Sekarang menggunakan CommentImage dengan image_url
    likes: CommentLike[];
    replies: Comment[];
}

interface AuthUser {
    id: number;
    nama_lengkap: string;
    avatar_url: string | null;
}

interface CommentItemProps {
    comment: Comment;
    currentUser: AuthUser | null;
    replyingTo: number | null;
    onSetReplyingTo: (id: number | null) => void;
    replyContent: string;
    onReplyContentChange: (content: string) => void;
    replyImages: File[];
    onReplyImageUpload: (files: FileList) => void;
    onRemoveReplyImage: (index: number) => void;
    onAddReply: (parentId: number) => void;
    onLikeComment: (commentId: number) => void;
    onLikeReply: (commentId: number, replyId: number) => void;
    isCommentLiked: (likes: CommentLike[]) => boolean;
    submitting: boolean;
}

const CommentItem: React.FC<CommentItemProps> = ({
    comment,
    currentUser,
    replyingTo,
    onSetReplyingTo,
    replyContent,
    onReplyContentChange,
    replyImages,
    onReplyImageUpload,
    onRemoveReplyImage,
    onAddReply,
    onLikeComment,
    onLikeReply,
    isCommentLiked,
    submitting
}) => {
    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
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
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    };

    return (
        <div className="border-b border-gray-200 pb-6 last:border-b-0">
            {/* Parent Comment */}
            <div className="flex space-x-3">
                <div className="flex-shrink-0">
                    {comment.user.avatar_url ? (
                        <img
                            src={comment.user.avatar_url}
                            alt={comment.user.nama_lengkap}
                            className="w-8 h-8 rounded-full object-cover border border-gray-200"
                        />
                    ) : (
                        <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-xs border border-gray-200">
                            {getInitials(comment.user.nama_lengkap)}
                        </div>
                    )}
                </div>
                <div className="flex-1">
                    <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                                <span className="font-semibold text-sm text-gray-900">
                                    {comment.user.nama_lengkap}
                                </span>
                                <span className="text-xs text-gray-500 flex items-center space-x-1">
                                    <Clock className="w-3 h-3" />
                                    <span>{formatDate(comment.created_at)}</span>
                                </span>
                            </div>
                        </div>
                        <p className="text-gray-800 text-sm mb-3">{comment.content}</p>
                        
                        {/* Comment Images */}
                        {comment.images && comment.images.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                                {comment.images.map((image) => (
                                    <img
                                        key={image.id}
                                        src={image.image_url}
                                        alt={image.alt_text || 'Comment image'}
                                        className="w-16 h-16 object-cover rounded border cursor-pointer hover:opacity-80 transition-opacity"
                                        onClick={() => window.open(image.image_url, '_blank')}
                                    />
                                ))}
                            </div>
                        )}
                        
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <button
                                onClick={() => onLikeComment(comment.id)}
                                className={`flex items-center space-x-1 transition duration-200 ${
                                    isCommentLiked(comment.likes) 
                                        ? 'text-purple-600' 
                                        : 'hover:text-purple-600'
                                }`}
                            >
                                <ThumbsUp className={`w-3 h-3 ${isCommentLiked(comment.likes) ? 'fill-current' : ''}`} />
                                <span>Suka ({comment.like_count})</span>
                            </button>
                            <button
                                onClick={() => onSetReplyingTo(replyingTo === comment.id ? null : comment.id)}
                                className="flex items-center space-x-1 hover:text-purple-600 transition duration-200"
                            >
                                <Reply className="w-3 h-3" />
                                <span>Balas</span>
                            </button>
                        </div>
                    </div>

                    {/* Reply Input */}
                    {replyingTo === comment.id && (
                        <div className="ml-8 mt-4">
                            <div className="flex space-x-3">
                                <div className="flex-shrink-0">
                                    {currentUser?.avatar_url ? (
                                        <img
                                            src={currentUser.avatar_url}
                                            alt={currentUser.nama_lengkap}
                                            className="w-6 h-6 rounded-full object-cover border border-gray-200"
                                        />
                                    ) : (
                                        <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-xs border border-gray-200">
                                            {getInitials(currentUser?.nama_lengkap || 'User')}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <textarea
                                        value={replyContent}
                                        onChange={(e) => onReplyContentChange(e.target.value)}
                                        placeholder="Tulis balasan..."
                                        rows={2}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                                        disabled={submitting}
                                    />
                                    
                                    {/* Image Upload for Reply */}
                                    <div className="mt-2">
                                        <input
                                            type="file"
                                            id="reply-images"
                                            multiple
                                            accept="image/*"
                                            onChange={(e) => e.target.files && onReplyImageUpload(e.target.files)}
                                            className="hidden"
                                            disabled={submitting}
                                        />
                                        <label
                                            htmlFor="reply-images"
                                            className="inline-flex items-center space-x-1 px-2 py-1 border border-gray-300 rounded text-xs text-gray-600 hover:bg-gray-50 cursor-pointer transition duration-200"
                                        >
                                            <ImageIcon className="w-3 h-3" />
                                            <span>Gambar</span>
                                        </label>
                                    </div>

                                    {/* Preview Reply Images */}
                                    {replyImages.length > 0 && (
                                        <div className="mt-2 flex flex-wrap gap-1">
                                            {replyImages.map((file, index) => (
                                                <div key={index} className="relative">
                                                    <img
                                                        src={URL.createObjectURL(file)}
                                                        alt={`Preview ${index}`}
                                                        className="w-12 h-12 object-cover rounded border"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => onRemoveReplyImage(index)}
                                                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"
                                                    >
                                                        <X className="w-2 h-2" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <div className="flex justify-end space-x-2 mt-2">
                                        <button
                                            onClick={() => onSetReplyingTo(null)}
                                            className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 transition duration-200 flex items-center space-x-1"
                                            disabled={submitting}
                                        >
                                            <X className="w-3 h-3" />
                                            <span>Batal</span>
                                        </button>
                                        <button
                                            onClick={() => onAddReply(comment.id)}
                                            disabled={!replyContent.trim() || submitting}
                                            className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-1 rounded text-sm transition duration-200 flex items-center space-x-1"
                                        >
                                            {submitting ? (
                                                <Loader2 className="w-3 h-3 animate-spin" />
                                            ) : (
                                                <Send className="w-3 h-3" />
                                            )}
                                            <span>{submitting ? 'Mengirim...' : 'Balas'}</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Replies */}
                    {comment.replies && comment.replies.length > 0 && (
                        <div className="ml-8 mt-4 space-y-4">
                            {comment.replies.map((reply) => (
                                <div key={reply.id} className="flex space-x-3">
                                    <div className="flex-shrink-0">
                                        {reply.user.avatar_url ? (
                                            <img
                                                src={reply.user.avatar_url}
                                                alt={reply.user.nama_lengkap}
                                                className="w-6 h-6 rounded-full object-cover border border-gray-200"
                                            />
                                        ) : (
                                            <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-xs border border-gray-200">
                                                {getInitials(reply.user.nama_lengkap)}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <div className="bg-gray-50 rounded-lg p-3">
                                            <div className="flex items-center justify-between mb-1">
                                                <div className="flex items-center space-x-2">
                                                    <span className="font-semibold text-xs text-gray-900">
                                                        {reply.user.nama_lengkap}
                                                    </span>
                                                    <span className="text-xs text-gray-500 flex items-center space-x-1">
                                                        <Clock className="w-3 h-3" />
                                                        <span>{formatDate(reply.created_at)}</span>
                                                    </span>
                                                </div>
                                            </div>
                                            <p className="text-gray-800 text-xs">{reply.content}</p>
                                            
                                            {/* Reply Images */}
                                            {reply.images && reply.images.length > 0 && (
                                                <div className="flex flex-wrap gap-1 mt-2">
                                                    {reply.images.map((image) => (
                                                        <img
                                                            key={image.id}
                                                            src={image.image_url}
                                                            alt={image.alt_text || 'Reply image'}
                                                            className="w-12 h-12 object-cover rounded border cursor-pointer hover:opacity-80 transition-opacity"
                                                            onClick={() => window.open(image.image_url, '_blank')}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                            
                                            <div className="flex items-center space-x-4 text-xs text-gray-500 mt-2">
                                                <button
                                                    onClick={() => onLikeReply(comment.id, reply.id)}
                                                    className={`flex items-center space-x-1 transition duration-200 ${
                                                        isCommentLiked(reply.likes) 
                                                            ? 'text-purple-600' 
                                                            : 'hover:text-purple-600'
                                                    }`}
                                                >
                                                    <ThumbsUp className={`w-3 h-3 ${isCommentLiked(reply.likes) ? 'fill-current' : ''}`} />
                                                    <span>Suka ({reply.like_count})</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CommentItem;