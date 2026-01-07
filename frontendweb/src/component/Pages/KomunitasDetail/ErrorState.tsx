import React from 'react';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';

interface ErrorStateProps {
    error: string;
    onRetry: () => void;
    onBack: () => void;
}

const ErrorState: React.FC<ErrorStateProps> = ({ error, onRetry, onBack }) => {
    return (
        <div className="max-w-4xl mx-auto p-4 bg-gray-50 min-h-screen mt-20 flex items-center justify-center">
            <div className="text-center bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <p className="text-gray-700 mb-2">Error: {error}</p>
                <div className="flex space-x-3 justify-center">
                    <button
                        onClick={onRetry}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition duration-200 flex items-center space-x-2"
                    >
                        <Loader2 className="w-4 h-4" />
                        <span>Coba Lagi</span>
                    </button>
                    <button
                        onClick={onBack}
                        className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition duration-200 flex items-center space-x-2"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Komunitas</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ErrorState;