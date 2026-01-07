import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:NeoWest/api/api.dart';

class EventApiService {
  Future<Map<String, dynamic>> fetchEventsAndCategories() async {
    try {
      final [eventsResponse, categoriesResponse] = await Future.wait([
        _apiGet(ApiEndpoint.event),
        _apiGet(ApiEndpoint.kategori),
      ]);

      // Handle different response formats
      final events = eventsResponse['data'] ?? [];
      final categories = categoriesResponse['data'] ?? [];

      return {
        'events': events,
        'categories': categories,
      };
    } catch (e) {
      print('API Service Error: $e');
      rethrow;
    }
  }

  Future<Map<String, dynamic>> _apiGet(String endpoint) async {
    try {
      final url = ApiConfig.uri(endpoint);

      final response = await http.get(
        url,
        headers: ApiConfig.defaultHeaders(),
      ).timeout(const Duration(seconds: 10));


      if (response.statusCode == 200) {
        final responseBody = jsonDecode(response.body);
        return responseBody;
      } else {
        throw Exception('HTTP ${response.statusCode}: ${response.body}');
      }
    } catch (e) {
      print('HTTP Error for $endpoint: $e');
      rethrow;
    }
  }
}