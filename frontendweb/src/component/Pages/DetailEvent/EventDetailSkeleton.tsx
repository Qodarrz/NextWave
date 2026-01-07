import React from 'react';
import Icon from '@mdi/react';
import { mdiImage, mdiCalendar, mdiAccountGroup, mdiMapMarker, mdiArrowLeft } from '@mdi/js';

const EventDetailSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen max-w-7xl mx-auto py-8 pt-20 md:mt-1 px-4 md:px-6">
      <div className="animate-pulse">
        {/* Back Button Skeleton */}
        <div className="flex items-center mb-6">
          <div className="w-5 h-5 bg-gray-300 rounded mr-2"></div>
          <div className="h-6 w-32 bg-gray-300 rounded"></div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Image Panel Skeleton */}
          <div className="w-full lg:w-1/2">
            <div className="bg-gray-300 rounded-2xl h-[300px] md:h-[500px] lg:h-[600px] flex items-center justify-center">
              <Icon path={mdiImage} size={3} className="text-gray-400" />
            </div>
          </div>

          {/* Content Panel Skeleton */}
          <div className="w-full lg:w-1/2">
            {/* Category Skeleton */}
            <div className="h-6 w-24 bg-gray-300 rounded-full mb-4"></div>

            {/* Title Skeleton */}
            <div className="h-8 w-3/4 bg-gray-300 rounded mb-4"></div>
            <div className="h-8 w-1/2 bg-gray-300 rounded mb-6"></div>

            {/* Description Skeleton */}
            <div className="space-y-3 mb-8">
              <div className="h-4 bg-gray-300 rounded w-full"></div>
              <div className="h-4 bg-gray-300 rounded w-5/6"></div>
              <div className="h-4 bg-gray-300 rounded w-4/6"></div>
              <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            </div>

            {/* Info Card Skeleton */}
            <div className="bg-gray-200 rounded-2xl p-6 mb-8">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-gray-300 rounded-lg mr-4"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-300 rounded w-32 mb-2"></div>
                  <div className="h-5 bg-gray-300 rounded w-40"></div>
                </div>
              </div>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gray-300 rounded-lg mr-4"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-300 rounded w-32 mb-2"></div>
                  <div className="h-5 bg-gray-300 rounded w-24"></div>
                </div>
              </div>
            </div>

            {/* Button Skeleton */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 h-12 bg-gray-300 rounded-xl"></div>
              <div className="flex-1 h-12 bg-gray-300 rounded-xl"></div>
            </div>

            {/* Status Message Skeleton */}
            <div className="mt-4 h-16 bg-gray-200 rounded-xl"></div>

            {/* Certificate Info Skeleton */}
            <div className="mt-6 h-16 bg-gray-200 rounded-xl"></div>
          </div>
        </div>

        {/* Map Skeleton */}
        <div className="mt-12 bg-gray-200 rounded-2xl p-6">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-gray-300 rounded-lg mr-3"></div>
            <div className="h-6 w-48 bg-gray-300 rounded"></div>
          </div>
          <div className="h-64 md:h-96 bg-gray-300 rounded-xl flex items-center justify-center">
            <Icon path={mdiMapMarker} size={2} className="text-gray-400" />
          </div>
          <div className="mt-4">
            <div className="h-4 bg-gray-300 rounded w-1/4 mb-2"></div>
            <div className="h-5 bg-gray-300 rounded w-3/4"></div>
          </div>
        </div>

        {/* Additional Info Skeleton */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Event Details Skeleton */}
          <div className="bg-gray-200 rounded-2xl p-6">
            <div className="h-7 w-32 bg-gray-300 rounded mb-6"></div>
            <div className="space-y-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="pb-4 border-b border-gray-300">
                  <div className="h-4 bg-gray-300 rounded w-32 mb-3"></div>
                  <div className="h-5 bg-gray-300 rounded w-40"></div>
                </div>
              ))}
            </div>
          </div>

          {/* Important Info Skeleton */}
          <div className="bg-gray-200 rounded-2xl p-6">
            <div className="h-7 w-40 bg-gray-300 rounded mb-6"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-start">
                  <div className="w-2 h-2 bg-gray-300 rounded-full mt-2 mr-3"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-300 rounded w-full"></div>
                    <div className="h-4 bg-gray-300 rounded w-5/6"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Organizer Info Skeleton */}
        <div className="mt-8 bg-gray-200 rounded-2xl p-6">
          <div className="h-7 w-32 bg-gray-300 rounded mb-6"></div>
          <div className="flex items-center">
            <div className="w-12 h-12 bg-gray-300 rounded-full mr-4"></div>
            <div className="flex-1">
              <div className="h-5 w-40 bg-gray-300 rounded mb-2"></div>
              <div className="h-4 w-56 bg-gray-300 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailSkeleton;