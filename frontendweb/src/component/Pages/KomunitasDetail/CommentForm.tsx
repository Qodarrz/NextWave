import React from 'react';
import { Send, ImageIcon, X, Loader2 } from 'lucide-react';

interface AuthUser {
    id: number;
    nama_lengkap: string;
    avatar_url: string | null;
}

interface CommentFormProps {
    currentUser: AuthUser | null;
    comment: string;
    onCommentChange: (value: string) => void;
    images: File[];
    onImageUpload: (files: FileList) => void;
    onRemoveImage: (index: number) => void;
    onSubmit: () => void;
    submitting: boolean;
}

const CommentForm: React.FC<CommentFormProps> = ({
    currentUser,
    comment,
    onCommentChange,
    images,
    onImageUpload,
    onRemoveImage,
    onSubmit,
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

    return (
        <div className="mb-8">
            <div className="flex space-x-3">
                <div className="flex-shrink-0">
                    {currentUser?.avatar_url ? (
                        <img
                            src={currentUser.avatar_url}
                            alt={currentUser.nama_lengkap}
                            className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
                        />
                    ) : (
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm shadow-sm">
                            {getInitials(currentUser?.nama_lengkap || 'User')}
                        </div>
                    )}
                </div>
                <div className="flex-1">
                    <textarea
                        value={comment}
                        onChange={(e) => onCommentChange(e.target.value)}
                        placeholder="Tulis komentar Anda..."
                        rows={3}
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                        disabled={submitting}
                    />
                    
                    {/* Image Upload for Comment */}
                    <div className="mt-2">
                        <input
                            type="file"
                            id="comment-images"
                            multiple
                            accept="image/*"
                            onChange={(e) => e.target.files && onImageUpload(e.target.files)}
                            className="hidden"
                            disabled={submitting}
                        />
                        <label
                            htmlFor="comment-images"
                            className="inline-flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 cursor-pointer transition duration-200"
                        >
                            <ImageIcon className="w-4 h-4" />
                            <span>Tambah Gambar</span>
                        </label>
                    </div>

                    {/* Preview Comment Images */}
                    {images.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                            {images.map((file, index) => (
                                <div key={index} className="relative">
                                    <img
                                        src={URL.createObjectURL(file)}
                                        alt={`Preview ${index}`}
                                        className="w-16 h-16 object-cover rounded border"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => onRemoveImage(index)}
                                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex justify-end mt-2">
                        <button
                            onClick={onSubmit}
                            disabled={!comment.trim() || submitting}
                            className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg transition duration-200 flex items-center space-x-2"
                        >
                            {submitting ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Send className="w-4 h-4" />
                            )}
                            <span>{submitting ? 'Mengirim...' : 'Kirim Komentar'}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CommentForm;