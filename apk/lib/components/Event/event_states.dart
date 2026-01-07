import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';
import 'event_card_detailed.dart';
import 'shimmer_components.dart';

class EventStates extends StatelessWidget {
  final bool isLoading;
  final bool hasError;
  final List<dynamic> events;
  final VoidCallback onRetry;
  final Set<int> registeredEventIds;

  const EventStates({
    super.key,
    required this.isLoading,
    required this.hasError,
    required this.events,
    required this.onRetry,
    this.registeredEventIds = const {},
  });

  @override
  Widget build(BuildContext context) {
    if (isLoading) return _buildLoadingState();
    if (hasError) return _buildErrorState();
    if (events.isEmpty) return _buildEmptyState();

    return _buildEventList();
  }

  Widget _buildLoadingState() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: 5,
      itemBuilder: (context, index) {
        return Padding(
          padding: const EdgeInsets.only(bottom: 16),
          child: EventShimmer(),
        );
      },
    );
  }

  Widget _buildErrorState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.error_outline_rounded,
            color: Colors.grey.shade400,
            size: 64,
          ),
          const SizedBox(height: 16),
          Text(
            'Gagal memuat event',
            style: AppTheme.textTheme.titleMedium?.copyWith(
              color: Colors.grey.shade600,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Coba refresh halaman',
            style: AppTheme.textTheme.bodyMedium?.copyWith(
              color: Colors.grey.shade500,
            ),
          ),
          const SizedBox(height: 20),
          ElevatedButton.icon(
            onPressed: onRetry,
            style: ElevatedButton.styleFrom(
              backgroundColor: AppTheme.primary,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
              ),
            ),
            icon: const Icon(Icons.refresh_rounded, size: 18),
            label: const Text('Coba Lagi'),
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.event_available_rounded,
            color: Colors.grey.shade400,
            size: 64,
          ),
          const SizedBox(height: 16),
          Text(
            'Tidak ada event',
            style: AppTheme.textTheme.titleMedium?.copyWith(
              color: Colors.grey.shade600,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Coba kategori lain atau kata kunci berbeda',
            style: AppTheme.textTheme.bodyMedium?.copyWith(
              color: Colors.grey.shade500,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEventList() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: events.length,
      itemBuilder: (context, index) {
        final event = events[index];
        final isRegistered = registeredEventIds.contains(event['id']);

        return Padding(
          padding: const EdgeInsets.only(bottom: 16),
          child: EventCardDetailed(event: event, isRegistered: isRegistered),
        );
      },
    );
  }
}
