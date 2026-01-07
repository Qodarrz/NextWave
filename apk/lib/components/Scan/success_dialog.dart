// components/Scan/success_dialog.dart
import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';

class SuccessDialog extends StatelessWidget {
  final String code;
  final Map<String, dynamic> response;
  final VoidCallback onClose;

  const SuccessDialog({
    super.key,
    required this.code,
    required this.response,
    required this.onClose,
  });

  @override
  Widget build(BuildContext context) {
    final data = response['data'] ?? {};
    final hasCertificate = data['certificate'] ?? false;
    
    return Dialog(
      backgroundColor: Colors.transparent,
      child: Container(
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // Success Icon
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: Colors.green.withOpacity(0.1),
                shape: BoxShape.circle,
              ),
              child: const Icon(
                Icons.check_circle,
                color: Colors.green,
                size: 50,
              ),
            ),
            
            const SizedBox(height: 20),
            
            // Title
            Text(
              "Absensi Berhasil!",
              style: AppTheme.textTheme.displayLarge?.copyWith(
                fontSize: 22,
                fontWeight: FontWeight.bold,
              ),
            ),
            
            const SizedBox(height: 16),
            
            // Message
            Text(
              response['message'] ?? "Absensi berhasil dicatat",
              textAlign: TextAlign.center,
              style: AppTheme.textTheme.bodyMedium?.copyWith(
                color: AppTheme.textThirdy.withOpacity(0.7),
              ),
            ),
            
            if (hasCertificate)
              Padding(
                padding: const EdgeInsets.only(top: 8.0),
                child: Text(
                  "Sertifikat telah dihasilkan",
                  style: AppTheme.textTheme.bodyMedium?.copyWith(
                    color: AppTheme.primary,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            
            const SizedBox(height: 20),
            
            // QR Data Info
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppTheme.primary.withOpacity(0.05),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: AppTheme.primary.withOpacity(0.1),
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    "Data QR:",
                    style: AppTheme.textTheme.bodySmall?.copyWith(
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    code,
                    style: AppTheme.textTheme.bodySmall?.copyWith(
                      color: AppTheme.textThirdy.withOpacity(0.6),
                    ),
                  ),
                ],
              ),
            ),
            
            const SizedBox(height: 24),
            
            // Close Button
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: onClose,
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppTheme.primary,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                child: const Text("Tutup"),
              ),
            ),
          ],
        ),
      ),
    );
  }
}