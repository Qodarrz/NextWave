import 'package:flutter/material.dart';
import 'package:NeoWest/components/layout/app_bar.dart';
import 'package:NeoWest/components/Home/banner_slider.dart';
import 'package:NeoWest/api/user_service.dart';

class WelcomeSection extends StatefulWidget {
  const WelcomeSection({super.key});

  @override
  State<WelcomeSection> createState() => _WelcomeSectionState();
}

class _WelcomeSectionState extends State<WelcomeSection> {
  String? userName;
  bool isLoading = true;
  String? errorMessage;

  @override
  void initState() {
    super.initState();
    _fetchUser();
  }

  Future<void> _fetchUser() async {
    print('=== Starting fetchUser ===');
    
    try {
      final data = await UserService.getMe();
      print('📡 Full API Response in WelcomeSection: $data');
      
      if (data != null && data is Map<String, dynamic>) {
        print('🔑 All keys in response: ${data.keys.toList()}');
        
        // Cek berbagai kemungkinan struktur response dengan lebih detail
        String? extractedName;
        
        // Debug setiap kemungkinan path
        print('🔍 Checking nama_lengkap: ${data['nama_lengkap']}');
        print('🔍 Checking user.nama_lengkap: ${data['user']?['nama_lengkap']}');
        print('🔍 Checking data.nama_lengkap: ${data['data']?['nama_lengkap']}');
        print('🔍 Checking name: ${data['name']}');
        print('🔍 Checking full_name: ${data['full_name']}');
        print('🔍 Checking username: ${data['username']}');
        
        // Coba berbagai path yang mungkin
        if (data['nama_lengkap'] != null && data['nama_lengkap'].toString().isNotEmpty) {
          extractedName = data['nama_lengkap'].toString();
        } else if (data['user'] != null && data['user'] is Map && data['user']['nama_lengkap'] != null) {
          extractedName = data['user']['nama_lengkap'].toString();
        } else if (data['data'] != null && data['data'] is Map && data['data']['nama_lengkap'] != null) {
          extractedName = data['data']['nama_lengkap'].toString();
        } else if (data['name'] != null && data['name'].toString().isNotEmpty) {
          extractedName = data['name'].toString();
        } else if (data['full_name'] != null && data['full_name'].toString().isNotEmpty) {
          extractedName = data['full_name'].toString();
        } else if (data['username'] != null && data['username'].toString().isNotEmpty) {
          extractedName = data['username'].toString();
        }
        
        print('🎯 Final extracted name: "$extractedName"');
        
        setState(() {
          userName = extractedName ?? "User";
          isLoading = false;
          errorMessage = null;
        });
      } else {
        print('❌ No valid data received from API');
        setState(() {
          userName = "User";
          isLoading = false;
          errorMessage = "Data tidak valid dari server";
        });
      }
      
    } catch (e) {
      print('❌ Error in fetchUser: $e');
      setState(() {
        userName = "User";
        isLoading = false;
        errorMessage = "Gagal memuat data pengguna";
      });
    }
    
    print('=== Finished fetchUser ===');
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        CustomAppBar(
          userName: isLoading 
            ? "Loading..." 
            : errorMessage != null 
              ? "User" 
              : userName ?? "User",
          greeting: _getGreeting(),
          onNotificationTap: () {},
          onProfileTap: () {},
          onSearchTap: () {},
          onSearchChanged: (v) {},
        ),
        if (errorMessage != null) ...[
          const SizedBox(height: 8),
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: Colors.orange[100],
              borderRadius: BorderRadius.circular(8),
            ),
            child: Row(
              children: [
                Icon(Icons.info, color: Colors.orange[800], size: 16),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    errorMessage!,
                    style: TextStyle(
                      color: Colors.orange[800],
                      fontSize: 12,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
        const SizedBox(height: 8),
        isLoading 
          ? const CircularProgressIndicator()
          : const BannerSlider(),
      ],
    );
  }
  
  String _getGreeting() {
    final hour = DateTime.now().hour;
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  }
}