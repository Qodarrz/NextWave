// services/qr_scan_service.dart
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:NeoWest/api/api.dart';

class QRScanService {
  static Future<Map<String, dynamic>> scanQRCode({
    required String qrData,
    required String token,
  }) async {
    try {
      final response = await apiPost(
        ApiEndpoint.absenqrcode,
        {
          'qr_data': qrData,
        },
        token: token,
      );
      
      return response;
    } catch (e) {
      rethrow;
    }
  }

  // Method untuk decode kegiatan_id dari QR data
  static int? decodeKegiatanId(String qrData) {
    try {
      // Jika QR data adalah JSON string
      final decoded = jsonDecode(qrData);
      if (decoded is Map<String, dynamic>) {
        return decoded['kegiatan_id'] as int?;
      }
    } catch (e) {
      // Jika bukan JSON, coba parse sebagai string langsung
      try {
        return int.tryParse(qrData);
      } catch (e) {
        return null;
      }
    }
    return null;
  }
}