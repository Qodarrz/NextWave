import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'package:NeoWest/helpers/theme_global.dart';
import 'package:NeoWest/components/layout/app_bar.dart';
import 'package:NeoWest/api/user_service.dart';

class KomunitasPage extends StatefulWidget {
  const KomunitasPage({super.key});

  @override
  State<KomunitasPage> createState() => _KomunitasPageState();
}

class _KomunitasPageState extends State<KomunitasPage> {
  List<dynamic> posts = [];
  bool isLoading = true;
  bool hasError = false;

  String? userName;
  bool isUserLoading = true;
  String? userError;

  @override
  void initState() {
    super.initState();
    _fetchUser();
    _fetchPosts();
  }

  Future<void> _fetchUser() async {
    try {
      final data = await UserService.getMe();

      String? extractedName;

      if (data != null && data is Map<String, dynamic>) {
        if (data['nama_lengkap'] != null) {
          extractedName = data['nama_lengkap'];
        } else if (data['user']?['nama_lengkap'] != null) {
          extractedName = data['user']['nama_lengkap'];
        } else if (data['data']?['nama_lengkap'] != null) {
          extractedName = data['data']['nama_lengkap'];
        } else if (data['name'] != null) {
          extractedName = data['name'];
        } else if (data['full_name'] != null) {
          extractedName = data['full_name'];
        } else if (data['username'] != null) {
          extractedName = data['username'];
        }
      }

      setState(() {
        userName = extractedName ?? "User";
        isUserLoading = false;
        userError = null;
      });
    } catch (e) {
      setState(() {
        userName = "User";
        isUserLoading = false;
        userError = "Gagal memuat data pengguna";
      });
    }
  }

  String _getGreeting() {
    final hour = DateTime.now().hour;
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  }

  Future<void> _fetchPosts() async {
    try {
      setState(() {
        isLoading = true;
        hasError = false;
      });

      final response = await http.get(
        Uri.parse(
          'https://backend-phi-murex-10.vercel.app/api/komunitas/posts',
        ),
      );

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        if (data['success'] == true) {
          setState(() {
            posts = data['data'];
            isLoading = false;
          });
        } else {
          throw Exception('Failed to load posts');
        }
      } else {
        throw Exception('Failed to load posts: ${response.statusCode}');
      }
    } catch (e) {
      setState(() {
        hasError = true;
        isLoading = false;
      });
    }
  }

  // ============================
  // Time Ago
  // ============================
  String _getTimeAgo(String dateString) {
    final date = DateTime.parse(dateString);
    final now = DateTime.now();
    final diff = now.difference(date);

    if (diff.inDays > 0) return "${diff.inDays}d";
    if (diff.inHours > 0) return "${diff.inHours}h";
    if (diff.inMinutes > 0) return "${diff.inMinutes}m";
    return "Just now";
  }

  // ============================
  // User Avatar
  // ============================
  Widget _buildUserAvatar(dynamic user) {
    if (user['avatar_url'] != null) {
      return CircleAvatar(
        backgroundImage: NetworkImage(user['avatar_url']),
        radius: 20,
      );
    }

    return CircleAvatar(
      backgroundColor: AppTheme.primary.withOpacity(0.1),
      radius: 20,
      child: Text(
        user['nama_lengkap']?[0]?.toUpperCase() ?? "?",
        style: TextStyle(
          color: AppTheme.primary,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }

  // ============================
  // Gambar Post
  // ============================
  Widget _buildPostImage(List<dynamic> images, int index) {
    if (images.isNotEmpty) {
      return Container(
        width: double.infinity,
        height: 300,
        margin: const EdgeInsets.symmetric(vertical: 8),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(12),
          image: DecorationImage(
            image: NetworkImage(images[0]['image_url']),
            fit: BoxFit.cover,
          ),
        ),
      );
    }
    return const SizedBox.shrink();
  }

  // ============================
  // Item Post
  // ============================
  Widget _buildPostItem(dynamic post, int index) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withOpacity(0.1),
            blurRadius: 10,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header user
          Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                _buildUserAvatar(post['user']),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        post['user']['nama_lengkap'] ?? "Unknown",
                        style: TextStyle(
                          fontWeight: FontWeight.w600,
                          fontSize: 16,
                          color: AppTheme.textThirdy,
                        ),
                      ),
                      Text(
                        _getTimeAgo(post['created_at']),
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.grey.shade500,
                        ),
                      ),
                    ],
                  ),
                ),
                Icon(Icons.more_horiz, color: Colors.grey.shade500),
              ],
            ),
          ),

          // Konten post
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (post['title'] != null && post['title'].isNotEmpty)
                  Text(
                    post['title'],
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 18,
                      color: AppTheme.textThirdy,
                    ),
                  ),
                if (post['title'] != null && post['title'].isNotEmpty)
                  const SizedBox(height: 8),
                Text(
                  post['content'] ?? "",
                  style: TextStyle(
                    fontSize: 15,
                    color: AppTheme.textThirdy.withOpacity(0.8),
                    height: 1.4,
                  ),
                ),
              ],
            ),
          ),

          _buildPostImage(post['images'], index),

          // Stats
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Row(
              children: [
                Row(
                  children: [
                    Icon(Icons.favorite_border,
                        color: Colors.grey.shade500, size: 20),
                    const SizedBox(width: 4),
                    Text(
                      '${post['like_count']}',
                      style: TextStyle(
                          fontSize: 12, color: Colors.grey.shade500),
                    ),
                  ],
                ),
                const SizedBox(width: 16),
                Row(
                  children: [
                    Icon(Icons.chat_bubble_outline,
                        color: Colors.grey.shade500, size: 20),
                    const SizedBox(width: 4),
                    Text(
                      '${post['comment_count']}',
                      style: TextStyle(
                          fontSize: 12, color: Colors.grey.shade500),
                    ),
                  ],
                ),
                const Spacer(),
                Row(
                  children: [
                    Icon(Icons.remove_red_eye_outlined,
                        color: Colors.grey.shade500, size: 20),
                    const SizedBox(width: 4),
                    Text(
                      '${post['view_count']}',
                      style: TextStyle(
                          fontSize: 12, color: Colors.grey.shade500),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // ============================
  // BUILD()
  // ============================
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: Column(
        children: [
          const SizedBox(height: 32),

          // App Bar sama seperti EventPage
          CustomAppBar(
            userName: isUserLoading
                ? "Loading..."
                : userError != null
                    ? "User"
                    : userName ?? "User",
            greeting: _getGreeting(),
            onNotificationTap: () {},
            onProfileTap: () {},
            onSearchTap: () {},
            onSearchChanged: (v) {},
          ),

          const SizedBox(height: 8),

          Expanded(
            child: isLoading
                ? const Center(
                    child: CircularProgressIndicator(
                      valueColor:
                          AlwaysStoppedAnimation<Color>(AppTheme.primary),
                    ),
                  )
                : hasError
                    ? Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(Icons.error_outline,
                                color: Colors.grey.shade400, size: 64),
                            const SizedBox(height: 16),
                            Text(
                              'Gagal memuat post',
                              style: TextStyle(
                                  color: Colors.grey.shade600, fontSize: 16),
                            ),
                            const SizedBox(height: 8),
                            ElevatedButton(
                              onPressed: _fetchPosts,
                              style: ElevatedButton.styleFrom(
                                backgroundColor: AppTheme.primary,
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(20),
                                ),
                              ),
                              child: const Text('Coba Lagi'),
                            ),
                          ],
                        ),
                      )
                    : RefreshIndicator(
                        onRefresh: _fetchPosts,
                        color: AppTheme.primary,
                        child: ListView.builder(
                          padding: const EdgeInsets.all(16),
                          itemCount: posts.length,
                          itemBuilder: (context, index) {
                            return _buildPostItem(posts[index], index);
                          },
                        ),
                      ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {},
        backgroundColor: AppTheme.primary,
        child: const Icon(Icons.add, color: Colors.white),
      ),
    );
  }
}
