import React from 'react';
import CommentItem from './CommentItem';
import { MessageCircle } from 'lucide-react';

interface User {
    id: number;
    nama_lengkap: string;
    avatar_url: string | null;
}

interface CommentImage {
    id: number;
    url: string;
    alt_text?: string;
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

interface AuthUser {
    id: number;
    nama_lengkap: string;
    avatar_url: string | null;
}

interface CommentListProps {
    comments: Comment[];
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

const CommentList: React.FC<CommentListProps> = ({
    comments,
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
    if (comments.length === 0) {
        return (
            <div className="text-center text-gray-500 py-8">
                <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Belum ada komentar</p>
                <p className="text-sm">Jadilah yang pertama berkomentar!</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {comments.map((comment) => (
                <CommentItem
                    key={comment.id}
                    comment={comment}
                    currentUser={currentUser}
                    replyingTo={replyingTo}
                    onSetReplyingTo={onSetReplyingTo}
                    replyContent={replyContent}
                    onReplyContentChange={onReplyContentChange}
                    replyImages={replyImages}
                    onReplyImageUpload={onReplyImageUpload}
                    onRemoveReplyImage={onRemoveReplyImage}
                    onAddReply={onAddReply}
                    onLikeComment={onLikeComment}
                    onLikeReply={onLikeReply}
                    isCommentLiked={isCommentLiked}
                    submitting={submitting}
                />
            ))}
        </div>
    );
};

export default CommentList;