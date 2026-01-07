import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import 'package:NeoWest/api/api.dart';

class EventRegistrationService {
  static Future<String?> _getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('token');
  }

  // Daftar ke event
  static Future<Map<String, dynamic>> registerForEvent(int kegiatanId) async {
    try {
      final token = await _getToken();
      if (token == null) {
        throw Exception('Token tidak tersedia. Silakan login kembali.');
      }

      final response = await apiPost(
        ApiEndpoint.pendaftaran,
        {
          'kegiatan_id': kegiatanId,
        },
        token: token,
      );

      return response;
    } catch (e) {
      rethrow;
    }
  }

  // Get semua registrasi user
  static Future<List<dynamic>> getMyRegistrations() async {
    try {
      final token = await _getToken();
      if (token == null) {
        throw Exception('Token tidak tersedia. Silakan login kembali.');
      }

      final response = await apiGet(
        ApiEndpoint.geteventterdaftar,
        queryParams: {
          'page': 1,
          'limit': 100, // Ambil semua data
        },
        token: token,
      );

      return response['data'] ?? [];
    } catch (e) {
      rethrow;
    }
  }

  // Get hanya ID event yang sudah didaftar
  static Future<Set<int>> getRegisteredEventIds() async {
    try {
      final registrations = await getMyRegistrations();
      final registeredIds = <int>{};
      
      for (final registration in registrations) {
        if (registration['kegiatan_id'] != null) {
          registeredIds.add(registration['kegiatan_id'] as int);
        }
      }
      
      return registeredIds;
    } catch (e) {
      // Jika error, return set kosong
      return <int>{};
    }
  }

  // Check apakah user sudah mendaftar ke event tertentu
  static Future<bool> isUserRegistered(int kegiatanId) async {
    try {
      final registeredIds = await getRegisteredEventIds();
      return registeredIds.contains(kegiatanId);
    } catch (e) {
      return false;
    }
  }

  // Batalkan pendaftaran
  static Future<Map<String, dynamic>> cancelRegistration(int pendaftaranId) async {
    try {
      final token = await _getToken();
      if (token == null) {
        throw Exception('Token tidak tersedia. Silakan login kembali.');
      }

      final path = ApiEndpoint.bataldaftar.replaceAll(':id', pendaftaranId.toString());
      final response = await apiPost(
        path,
        {},
        token: token,
      );

      return response;
    } catch (e) {
      rethrow;
    }
  }
}