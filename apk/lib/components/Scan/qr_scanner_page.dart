import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import 'package:NeoWest/helpers/theme_global.dart';
import 'package:NeoWest/components/Scan/shared_preferences.dart';
import 'package:NeoWest/components/Scan/qr_scan_service.dart';
import 'success_dialog.dart';
import 'error_dialog.dart';

class QRScannerPage extends StatefulWidget {
  const QRScannerPage({super.key});

  @override
  State<QRScannerPage> createState() => _QRScannerPageState();
}

class _QRScannerPageState extends State<QRScannerPage> {
  MobileScannerController cameraController = MobileScannerController();
  String? scannedResult;
  bool _isProcessing = false;
  bool isTorchOn = false;
  String? _token;

  @override
  void initState() {
    super.initState();
    _loadToken();
  }

  void _loadToken() async {
    _token = await SharedPreferencesHelper.getToken();
  }

  @override
  void dispose() {
    cameraController.dispose();
    super.dispose();
  }

  void _handleBarcodeCapture(BarcodeCapture barcode) {
    if (_isProcessing || _token == null) return;
    
    setState(() {
      _isProcessing = true;
    });

    final String? code = barcode.barcodes.firstOrNull?.rawValue;
    
    if (code != null && code.isNotEmpty) {
      cameraController.stop();
      _processQRCode(code);
    } else {
      setState(() {
        _isProcessing = false;
      });
      _showError("QR code tidak valid atau kosong");
    }
  }

  void _processQRCode(String qrData) async {
    try {
      // Decode kegiatan_id dari QR data
      final kegiatanId = QRScanService.decodeKegiatanId(qrData);
      
      if (kegiatanId == null) {
        _showError("Format QR code tidak valid");
        return;
      }

      // Kirim ke backend
      final response = await QRScanService.scanQRCode(
        qrData: qrData,
        token: _token!,
      );

      if (response['success'] == true) {
        _showSuccess(qrData, response);
      } else {
        _showError(response['message'] ?? "Gagal memproses QR code");
      }
    } catch (e) {
      _showError("Terjadi kesalahan: ${e.toString()}");
    }
  }

  void _showSuccess(String code, Map<String, dynamic> response) {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      showDialog(
        context: context,
        barrierDismissible: false,
        builder: (context) => SuccessDialog(
          code: code,
          response: response,
          onClose: () {
            Navigator.pop(context); // Close success dialog
            Navigator.pop(context); // Close scanner page
          },
        ),
      );
    });
  }

  void _showError(String message) {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      showDialog(
        context: context,
        builder: (context) => ErrorDialog(
          message: message,
          onRetry: () {
            Navigator.pop(context); // Close error dialog
            setState(() {
              _isProcessing = false;
            });
            cameraController.start(); // Start scanner lagi
          },
        ),
      );
    });
  }

  void _toggleFlash() {
    cameraController.toggleTorch();
    setState(() {
      isTorchOn = !isTorchOn;
    });
  }

  void _switchCamera() {
    cameraController.switchCamera();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        backgroundColor: Colors.black,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(
          "Scan QR Code",
          style: const TextStyle(
            color: Colors.white,
            fontFamily: 'SFProDisplay',
            fontWeight: FontWeight.w600,
          ),
        ),
        actions: [
          IconButton(
            icon: Icon(
              isTorchOn ? Icons.flash_on : Icons.flash_off,
              color: isTorchOn ? Colors.yellow : Colors.white,
            ),
            onPressed: _toggleFlash,
          ),
          IconButton(
            icon: const Icon(Icons.cameraswitch, color: Colors.white),
            onPressed: _switchCamera,
          ),
        ],
      ),
      body: Column(
        children: [
          Expanded(
            child: Stack(
              children: [
                MobileScanner(
                  controller: cameraController,
                  onDetect: _handleBarcodeCapture,
                  fit: BoxFit.cover,
                ),
                _buildScannerOverlay(),
                if (_isProcessing)
                  Container(
                    color: Colors.black.withOpacity(0.7),
                    child: const Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          CircularProgressIndicator(
                            valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                          ),
                          SizedBox(height: 16),
                          Text(
                            "Memproses QR Code...",
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 16,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.all(20),
            color: Colors.black,
            child: Column(
              children: [
                const Text(
                  "Arahkan kamera ke QR code",
                  style: TextStyle(
                    color: Colors.white,
                    fontFamily: 'SFProDisplay',
                    fontSize: 16,
                  ),
                ),
                const SizedBox(height: 10),
                Text(
                  "Pindai kode QR dengan menempatkannya dalam bingkai",
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    color: Colors.white.withOpacity(0.7),
                    fontFamily: 'SFProDisplay',
                    fontSize: 14,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildScannerOverlay() {
    return Center(
      child: Container(
        width: 250,
        height: 250,
        decoration: BoxDecoration(
          border: Border.all(
            color: AppTheme.primary,
            width: 2,
          ),
          borderRadius: BorderRadius.circular(12),
        ),
        child: CustomPaint(
          painter: ScannerOverlayPainter(),
        ),
      ),
    );
  }
}

ScannerOverlayPainter() {
}