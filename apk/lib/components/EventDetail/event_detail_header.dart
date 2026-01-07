import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';

class EventDetailHeader extends StatelessWidget {
  final Map<String, dynamic> event;

  const EventDetailHeader({super.key, required this.event});

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 280,
      width: double.infinity,
      decoration: BoxDecoration(
        color: AppTheme.primary.withOpacity(0.1),
        borderRadius: const BorderRadius.only(
          bottomLeft: Radius.circular(24),
          bottomRight: Radius.circular(24),
        ),
      ),
      child: ClipRRect(
        borderRadius: const BorderRadius.only(
          bottomLeft: Radius.circular(24),
          bottomRight: Radius.circular(24),
        ),
        child: event['flyer_kegiatan'] != null && event['flyer_kegiatan'].isNotEmpty
            ? Image.network(
                event['flyer_kegiatan'],
                fit: BoxFit.cover,
                loadingBuilder: (context, child, loadingProgress) {
                  if (loadingProgress == null) return child;
                  return Center(
                    child: CircularProgressIndicator(
                      value: loadingProgress.expectedTotalBytes != null
                          ? loadingProgress.cumulativeBytesLoaded /
                              loadingProgress.expectedTotalBytes!
                          : null,
                      color: AppTheme.primary,
                    ),
                  );
                },
                errorBuilder: (context, error, stackTrace) {
                  return _buildImagePlaceholder();
                },
              )
            : _buildImagePlaceholder(),
      ),
    );
  }

  Widget _buildImagePlaceholder() {
    return Container(
      color: AppTheme.primary.withOpacity(0.1),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.event_rounded, color: AppTheme.primary.withOpacity(0.5), size: 64),
          const SizedBox(height: 8),
          Text(
            'No Image Available',
            style: AppTheme.textTheme.bodyMedium?.copyWith(
              color: AppTheme.primary.withOpacity(0.6),
            ),
          ),
        ],
      ),
    );
  }
}