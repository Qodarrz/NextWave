// component/Pages/JadwalEvent/EventSkeleton.tsx
import React from "react";

export const EventSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-24 pb-12 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="bg-gray-300 h-10 w-64 rounded-lg animate-pulse mx-auto mb-4"></div>
          <div className="bg-gray-300 h-6 w-80 rounded-lg animate-pulse mx-auto"></div>
        </div>
        
        <div className="space-y-6">
          {[...Array(3)].map((_, index) => (
            <div
              key={index}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden transition-all duration-200 ease-in-out"
            >
              <div className="p-6">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-4">
                      <div className="bg-gray-300 h-6 w-20 rounded-full animate-pulse mr-2"></div>
                      <div className="bg-gray-300 h-6 w-16 rounded-full animate-pulse"></div>
                    </div>

                    <div className="bg-gray-300 h-7 w-3/4 rounded-lg animate-pulse mb-3"></div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="bg-gray-300 h-4 w-full rounded animate-pulse"></div>
                      <div className="bg-gray-300 h-4 w-5/6 rounded animate-pulse"></div>
                      <div className="bg-gray-300 h-4 w-4/6 rounded animate-pulse"></div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center text-sm mb-4 space-y-2 sm:space-y-0">
                      <div className="flex items-center mr-6">
                        <div className="bg-gray-300 h-4 w-4 rounded-full animate-pulse mr-2"></div>
                        <div className="bg-gray-300 h-4 w-32 rounded animate-pulse"></div>
                      </div>
                      <div className="flex items-center">
                        <div className="bg-gray-300 h-4 w-4 rounded-full animate-pulse mr-2"></div>
                        <div className="bg-gray-300 h-4 w-40 rounded animate-pulse"></div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 md:mt-0 md:ml-6">
                    <div className="w-32 h-32 bg-gray-300 rounded-lg animate-pulse"></div>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                  <div className="bg-gray-300 h-4 w-24 rounded animate-pulse"></div>
                  <div className="bg-gray-300 h-6 w-20 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};