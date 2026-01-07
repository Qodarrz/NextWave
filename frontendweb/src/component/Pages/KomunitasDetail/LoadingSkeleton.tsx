import React from 'react';

const LoadingSkeleton: React.FC = () => {
    const PostSkeleton = () => (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 animate-pulse">
            <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
                <div className="space-y-2 flex-1">
                    <div className="h-4 bg-gray-300 rounded w-32"></div>
                    <div className="h-3 bg-gray-300 rounded w-20"></div>
                </div>
            </div>
            <div className="space-y-3 mb-4">
                <div className="h-6 bg-gray-300 rounded w-3/4"></div>
                <div className="h-4 bg-gray-300 rounded w-full"></div>
                <div className="h-4 bg-gray-300 rounded w-2/3"></div>
            </div>
        </div>
    );

    const CommentSkeleton = () => (
        <div className="bg-white rounded-lg border border-gray-200 p-4 animate-pulse">
            <div className="flex space-x-3">
                <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-300 rounded w-24"></div>
                    <div className="h-3 bg-gray-300 rounded w-full"></div>
                    <div className="h-3 bg-gray-300 rounded w-2/3"></div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto p-4 bg-gray-50 min-h-screen mt-20">
            <PostSkeleton />
            <div className="mt-6 space-y-4">
                {[...Array(3)].map((_, index) => (
                    <CommentSkeleton key={index} />
                ))}
            </div>
        </div>
    );
};

export default LoadingSkeleton;