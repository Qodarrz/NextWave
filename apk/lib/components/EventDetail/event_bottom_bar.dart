import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';

class EventBottomBar extends StatelessWidget {
  final Map<String, dynamic> event;
  final bool isLoading;
  final bool isRegistered;
  final VoidCallback onRegister;

  const EventBottomBar({
    super.key,
    required this.event,
    required this.isLoading,
    required this.isRegistered,
    required this.onRegister,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        border: Border(top: BorderSide(color: AppTheme.primary.withOpacity(0.2))),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.08),
            blurRadius: 12,
            offset: const Offset(0, -4),
          ),
        ],
      ),
      child: Row(
        children: [
          // Price/Status Info
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (event['harga_tiket'] != null && event['harga_tiket'] > 0)
                  Text(
                    'Rp ${event['harga_tiket']}',
                    style: AppTheme.textTheme.displayLarge?.copyWith(
                      fontSize: 20,
                      color: AppTheme.primary,
                    ),
                  )
                else
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.green.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: Colors.green.withOpacity(0.3)),
                    ),
                    child: Text(
                      'GRATIS',
                      style: AppTheme.textTheme.titleSmall?.copyWith(
                        color: Colors.green.shade700,
                        fontSize: 12,
                      ),
                    ),
                  ),
                const SizedBox(height: 4),
                Text(
                  '${event['kuota_peserta']} kuota tersedia',
                  style: AppTheme.textTheme.bodyMedium?.copyWith(
                    color: AppTheme.textThirdy.withOpacity(0.6),
                  ),
                ),
              ],
            ),
          ),

          // Register Button
          SizedBox(
            width: 160,
            child: isRegistered
                ? Container(
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    decoration: BoxDecoration(
                      color: Colors.green.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: Colors.green.withOpacity(0.3)),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          Icons.check_circle_rounded,
                          color: Colors.green.shade600,
                          size: 18,
                        ),
                        const SizedBox(width: 8),
                        Text(
                          'Terdaftar',
                          style: AppTheme.textTheme.bodyLarge?.copyWith(
                            color: Colors.green.shade700,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                    ),
                  )
                : ElevatedButton(
                    onPressed: isLoading ? null : onRegister,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppTheme.primary,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                      elevation: 2,
                      shadowColor: AppTheme.primary.withOpacity(0.3),
                    ),
                    child: isLoading
                        ? SizedBox(
                            width: 18,
                            height: 18,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              valueColor: AlwaysStoppedAnimation<Color>(
                                Colors.white,
                              ),
                            ),
                          )
                        : Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(Icons.event_available_rounded, size: 18),
                              const SizedBox(width: 6),
                              Text(
                                'Daftar Sekarang',
                                style: AppTheme.textTheme.labelLarge?.copyWith(
                                  fontSize: 14,
                                ),
                              ),
                            ],
                          ),
                  ),
          ),
        ],
      ),
    );
  }
}