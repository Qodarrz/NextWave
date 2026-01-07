import React from 'react';
import { Eye, MessageCircle, ThumbsUp, Share2, Loader2 } from 'lucide-react';

interface PostStatsProps {
    viewCount: number;
    commentCount: number;
    likeCount: number;
    isLiked: boolean;
    onLike: () => void;
    isLoading?: boolean;
}

const PostStats: React.FC<PostStatsProps> = ({ 
    viewCount, 
    commentCount, 
    likeCount, 
    isLiked, 
    onLike,
    isLoading = false
}) => {
    return (
        <div className="border-t border-gray-200 pt-4">
            <div className="flex justify-between items-center mb-4">
                <div className="flex space-x-6 text-sm text-gray-500">
                    <span className="flex items-center space-x-1">
                        <Eye className="w-4 h-4" />
                        <span>{viewCount} dilihat</span>
                    </span>
                    <span className="flex items-center space-x-1">
                        <MessageCircle className="w-4 h-4" />
                        <span>{commentCount} komentar</span>
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-gray-200 pt-4">
                <button
                    onClick={onLike}
                    disabled={isLoading}
                    className={`flex items-center justify-center space-x-2 py-3 rounded-lg transition duration-200 font-medium ${
                        isLiked 
                            ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-sm' 
                            : 'bg-white text-gray-700 hover:bg-purple-50 hover:text-purple-600 border border-gray-200 hover:border-purple-300'
                    } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    {isLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        <ThumbsUp className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                    )}
                    <span>Suka ({likeCount})</span>
                </button>
                
                <button className="flex items-center justify-center space-x-2 py-3 rounded-lg bg-white text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition duration-200 font-medium border border-gray-200 hover:border-purple-300">
                    <Share2 className="w-5 h-5" />
                    <span>Bagikan</span>
                </button>
            </div>
        </div>
    );
};

export default PostStats;