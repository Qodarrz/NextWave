// api_config.dart
import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiConfig {
  // Base URL utama
  static const String baseUrl = 'https://backend-phi-murex-10.vercel.app/api';
  // static const String baseUrl = 'http://localhost:5656/api';

  // Default headers
  static Map<String, String> defaultHeaders({String? token}) {
    final headers = <String, String>{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (token != null && token.isNotEmpty) {
      headers['Authorization'] = 'Bearer $token';
    }

    return headers;
  }

  // Generate Uri dengan optional query params
  static Uri uri(String path, [Map<String, dynamic>? queryParams]) {
    final full = '$baseUrl$path';

    if (queryParams == null || queryParams.isEmpty) {
      return Uri.parse(full);
    }

    return Uri.parse(full).replace(
      queryParameters: {
        for (var item in queryParams.entries) item.key: '${item.value}',
      },
    );
  }
}

/// =======================
///   Endpoint Variabel
/// =======================
class ApiEndpoint {
  // Auth
  static const String login = '/auth/login';
  static const String register = '/auth/register';
  static const String verifyOtp = '/auth/verify';

  static const String profile = '/users/me';

  static const String event = '/kegiatan';
  static const String eventdetail = '/kegiatan/:id';

  static const String kategori = '/kategori';

  static const String me = '/users/me';

  static const String pendaftaran = '/pendaftaran/daftar';
  static const String jadwal = '/pendaftaran/my-registrations';
  static const String bataldaftar = '/pendaftaran/:id/batalkan';

  static const String komunitas = '/komunitas/posts';
  static const String komunitasdetail = '/komunitas/posts/:id';
  static const String buatposts = '/komunitas/posts';

  static const String geteventterdaftar = '/pendaftaran/my-registrations';

  static const String absenqrcode = '/absen/scanqr';

  // User
  static const String updateProfile = '/user/update';

  // Produk (contoh)
  static const String products = '/products';
  static const String productDetail = '/products/detail';

  // Dashboard
  static const String dashboard = '/dashboard';
}

/// =======================
///       API GET
/// =======================
Future<Map<String, dynamic>> apiGet(
  String path, {
  Map<String, dynamic>? queryParams,
  String? token,
}) async {
  final url = ApiConfig.uri(path, queryParams);

  final resp = await http.get(
    url,
    headers: ApiConfig.defaultHeaders(token: token),
  );

  if (resp.statusCode >= 200 && resp.statusCode < 300) {
    return jsonDecode(resp.body) as Map<String, dynamic>;
  } else {
    throw Exception(
      'GET ${url.toString()} failed: ${resp.statusCode} - ${resp.body}',
    );
  }
}

/// =======================
///       API POST
/// =======================
Future<Map<String, dynamic>> apiPost(
  String path,
  Map<String, dynamic> body, {
  String? token,
}) async {
  final url = ApiConfig.uri(path);

  final resp = await http.post(
    url,
    headers: ApiConfig.defaultHeaders(token: token),
    body: jsonEncode(body),
  );

  if (resp.statusCode >= 200 && resp.statusCode < 300) {
    return jsonDecode(resp.body) as Map<String, dynamic>;
  } else {
    throw Exception(
      'POST ${url.toString()} failed: ${resp.statusCode} - ${resp.body}',
    );
  }
}

/// =======================
///   API Service for Event Registration
/// =======================
class EventRegistrationService {
  // Daftar ke kegiatan
  static Future<Map<String, dynamic>> registerForEvent({
    required int kegiatanId,
    required String token,
  }) async {
    try {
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

  // Get my registrations
  static Future<Map<String, dynamic>> getMyRegistrations({
    required String token,
    int page = 1,
    int limit = 100,
  }) async {
    try {
      final response = await apiGet(
        ApiEndpoint.geteventterdaftar,
        queryParams: {
          'page': page,
          'limit': limit,
        },
        token: token,
      );
      return response;
    } catch (e) {
      rethrow;
    }
  }

  // Batalkan pendaftaran
  static Future<Map<String, dynamic>> cancelRegistration({
    required int pendaftaranId,
    required String token,
  }) async {
    try {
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