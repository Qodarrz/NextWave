import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';
import '../components/Scan/manual_input_dialog.dart';
import '../components/Scan/qr_scanner_page.dart';

class ScanQRPage extends StatelessWidget {
  const ScanQRPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.background,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              // QR Scanner Container
              Container(
                width: 240,
                height: 240,
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                    colors: [
                      AppTheme.primary.withOpacity(0.1),
                      AppTheme.primary.withOpacity(0.05),
                    ],
                  ),
                  border: Border.all(
                    color: AppTheme.primary.withOpacity(0.3),
                    width: 2,
                  ),
                  borderRadius: BorderRadius.circular(20),
                  boxShadow: [
                    BoxShadow(
                      color: AppTheme.primary.withOpacity(0.1),
                      blurRadius: 15,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      Icons.qr_code_scanner,
                      size: 120,
                      color: AppTheme.primary.withOpacity(0.7),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      "Scanner Area",
                      style: AppTheme.textTheme.bodyLarge?.copyWith(
                        color: AppTheme.primary.withOpacity(0.6),
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
              ),
              
              const SizedBox(height: 48),
              
              // Title
              Text(
                "Scan QR Code",
                style: AppTheme.textTheme.displayLarge?.copyWith(
                  fontSize: 28,
                  fontWeight: FontWeight.bold,
                ),
              ),
              
              const SizedBox(height: 16),
              
              // Description
              Text(
                "Arahkan kamera ke QR code untuk\nmemindai informasi dengan jelas",
                textAlign: TextAlign.center,
                style: AppTheme.textTheme.bodyMedium?.copyWith(
                  color: AppTheme.textThirdy.withOpacity(0.7),
                  fontSize: 16,
                  height: 1.5,
                ),
              ),
              
              const SizedBox(height: 48),
              
              // Scan Button
              SizedBox(
                width: double.infinity,
                child: ElevatedButton.icon(
                  onPressed: () {
                    _startQRScan(context);
                  },
                  icon: const Icon(Icons.qr_code_scanner, size: 24),
                  label: Text(
                    "Mulai Scan",
                    style: AppTheme.textTheme.labelLarge,
                  ),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppTheme.primary,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 18),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                    elevation: 2,
                    shadowColor: AppTheme.primary.withOpacity(0.3),
                  ),
                ),
              ),
              
              const SizedBox(height: 16),
              
              // Manual Input Button
              SizedBox(
                width: double.infinity,
                child: TextButton.icon(
                  onPressed: () {
                    _showManualInput(context);
                  },
                  icon: Icon(
                    Icons.keyboard_alt_outlined,
                    color: AppTheme.primary,
                  ),
                  label: Text(
                    "Input Manual",
                    style: AppTheme.textTheme.bodyLarge?.copyWith(
                      color: AppTheme.primary,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  style: TextButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                    backgroundColor: AppTheme.primary.withOpacity(0.05),
                  ),
                ),
              ),
              
              const SizedBox(height: 24),
              
              // Additional Info
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: AppTheme.primary.withOpacity(0.02),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: AppTheme.primary.withOpacity(0.1),
                  ),
                ),
                child: Row(
                  children: [
                    Icon(
                      Icons.info_outline,
                      color: AppTheme.primary,
                      size: 20,
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        "Pastikan QR code dalam kondisi baik dan terang",
                        style: AppTheme.textTheme.bodySmall?.copyWith(
                          color: AppTheme.textThirdy.withOpacity(0.6),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _startQRScan(BuildContext context) {
    // Navigate to actual QR Scanner page
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const QRScannerPage(),
      ),
    );
  }

  void _showManualInput(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => const ManualInputDialog(),
    );
  }
}