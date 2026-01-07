import 'package:NeoWest/api/api.dart';
import 'package:NeoWest/api/token_helper.dart';

class UserService {
  static Future<Map<String, dynamic>?> getMe() async {
    try {
      print('🔐 Starting getMe API call...');

      final token = await TokenHelper.getToken();
      print(
        '🔐 Token: ${token != null ? "exists (${token.length} chars)" : "null"}',
      );

      if (token == null) {
        print('❌ No token found');
        return null;
      }

      print('🌐 Calling API endpoint: ${ApiEndpoint.me}');
      final data = await apiGet(ApiEndpoint.me, token: token);

      // Debug lebih detail
      print('📡 Raw API Response Type: ${data.runtimeType}');
      print('📡 Raw API Response: $data');

      if (data != null) {
        print('🔑 All keys in response: ${data.keys.toList()}');

        // Print semua key-value untuk inspeksi
        data.forEach((key, value) {
          print('   $key: $value (${value.runtimeType})');
        });
      } else {
        print('❌ API returned null data');
      }

      return data;
    } catch (e) {
      print('❌ UserService Error: $e');
      return null;
    }
  }
}
