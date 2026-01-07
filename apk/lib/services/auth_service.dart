import '../api/api.dart';

class AuthService {
  Future<Map<String, dynamic>> verifyOtp(String otp, String token) async {
    final data = {"otp": otp, "token": token};

    final res = await apiPost(
      ApiEndpoint.verifyOtp,
      data,
      token: token, // HARUS ADA, karena backend pakai req.user
    );

    return res;
  }
}
