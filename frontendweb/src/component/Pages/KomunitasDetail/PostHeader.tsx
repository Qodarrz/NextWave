import React from 'react';
import { Clock } from 'lucide-react';

interface User {
    id: number;
    nama_lengkap: string;
    avatar_url: string | null;
}

interface PostHeaderProps {
    user: User;
    postType: string;
    createdAt: string;
}

const PostHeader: React.FC<PostHeaderProps> = ({ user, postType, createdAt }) => {
    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const getPostTypeColor = (type: string) => {
        switch (type) {
            case 'thread':
                return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'question':
                return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'announcement':
                return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'discussion':
                return 'bg-purple-100 text-purple-800 border-purple-200';
            default:
                return 'bg-purple-100 text-purple-800 border-purple-200';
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
            case 'discussion':
                return 'Diskusi';
            default:
                return type;
        }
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
        <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                    {user.avatar_url ? (
                        <img
                            src={user.avatar_url}
                            alt={user.nama_lengkap}
                            className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                        />
                    ) : (
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg shadow-sm">
                            {getInitials(user.nama_lengkap)}
                        </div>
                    )}
                </div>
                <div>
                    <div className="flex items-center space-x-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                            {user.nama_lengkap}
                        </h3>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getPostTypeColor(postType)}`}>
                            {getPostTypeLabel(postType)}
                        </span>
                    </div>
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                        <Clock className="w-4 h-4" />
                        <span>{formatDate(createdAt)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PostHeader;