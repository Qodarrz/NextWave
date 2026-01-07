import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';

class EventContactSection extends StatelessWidget {
  final Map<String, dynamic> creator;

  const EventContactSection({super.key, required this.creator});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppTheme.primary.withOpacity(0.05),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppTheme.primary.withOpacity(0.2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(
                Icons.contact_page_rounded,
                color: AppTheme.primary,
                size: 20,
              ),
              const SizedBox(width: 8),
              Text(
                'Kontak Penyelenggara',
                style: AppTheme.textTheme.displayMedium?.copyWith(
                  fontSize: 18,
                  color: AppTheme.textThirdy,
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AppTheme.primary.withOpacity(0.1)),
            ),
            child: Row(
              children: [
                Container(
                  width: 44,
                  height: 44,
                  decoration: BoxDecoration(
                    color: AppTheme.primary,
                    shape: BoxShape.circle,
                  ),
                  child: Icon(
                    Icons.person_rounded,
                    size: 20,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        creator['nama_lengkap'] ?? 'Anonymous',
                        style: AppTheme.textTheme.displayMedium?.copyWith(
                          fontSize: 16,
                          color: AppTheme.textThirdy,
                        ),
                      ),
                      if (creator['email'] != null)
                        Padding(
                          padding: const EdgeInsets.only(top: 4),
                          child: Text(
                            creator['email'],
                            style: AppTheme.textTheme.bodyMedium?.copyWith(
                              color: AppTheme.textThirdy.withOpacity(0.7),
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}