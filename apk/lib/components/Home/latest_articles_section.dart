import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'package:NeoWest/helpers/theme_global.dart';
import 'package:NeoWest/components/Home/section_header.dart';
import 'package:NeoWest/api/api.dart';

class CommunitySection extends StatefulWidget {
  const CommunitySection({super.key});

  @override
  State<CommunitySection> createState() => _CommunitySectionState();
}

class _CommunitySectionState extends State<CommunitySection> {
  List<dynamic> _posts = [];
  bool _isLoading = true;
  bool _hasError = false;

  @override
  void initState() {
    super.initState();
    _fetchCommunityPosts();
  }

  Future<void> _fetchCommunityPosts() async {
    try {
      final response = await apiGet(ApiEndpoint.komunitas);
      if (response['success'] == true) {
        setState(() {
          _posts = response['data'];
          _isLoading = false;
        });
      } else {
        throw Exception('Failed to load posts');
      }
    } catch (e) {
      print('Error fetching posts: $e');
      setState(() {
        _hasError = true;
        _isLoading = false;
      });
    }
  }

  Future<void> _likePost(int postId) async {
    try {
      // Implement like API call here
      // await apiPost('${ApiEndpoint.komunitas}/$postId/like', {});
      
      // Update UI optimistically
      setState(() {
        final post = _posts.firstWhere((post) => post['id'] == postId);
        final isLiked = post['likes']?.isNotEmpty ?? false;
        
        if (isLiked) {
          post['like_count'] = (post['like_count'] ?? 1) - 1;
          post['likes'] = [];
        } else {
          post['like_count'] = (post['like_count'] ?? 0) + 1;
          post['likes'] = [{'id': DateTime.now().millisecondsSinceEpoch}];
        }
      });
    } catch (e) {
      print('Error liking post: $e');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SectionHeader(
            title: "Komunitas",
            onSeeAllPressed: () {
              // Navigate to full community page
            },
          ),
          const SizedBox(height: 16),
          
          if (_isLoading) _buildLoadingState(),
          if (_hasError) _buildErrorState(),
          if (!_isLoading && !_hasError) _buildPostsList(),
        ],
      ),
    );
  }

  Widget _buildLoadingState() {
    return Column(
      children: List.generate(3, (index) => _buildPostShimmer()),
    );
  }

  Widget _buildErrorState() {
    return Container(
      padding: const EdgeInsets.all(32),
      child: Column(
        children: [
          Icon(
            Icons.error_outline_rounded,
            color: Colors.grey.shade400,
            size: 48,
          ),
          const SizedBox(height: 16),
          Text(
            'Gagal memuat post',
            style: AppTheme.textTheme.bodyMedium?.copyWith(
              color: Colors.grey.shade600,
            ),
          ),
          const SizedBox(height: 8),
          ElevatedButton(
            onPressed: _fetchCommunityPosts,
            child: Text('Coba Lagi'),
          ),
        ],
      ),
    );
  }

  Widget _buildPostsList() {
    return Column(
      children: _posts.map((post) => CommunityPostItem(
        post: post,
        onLike: () => _likePost(post['id']),
        onComment: () {
          // Navigate to comments page
        },
        onShare: () {
          // Share post
        },
      )).toList(),
    );
  }

  Widget _buildPostShimmer() {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.background,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.grey.shade100),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              CircleAvatar(
                radius: 20,
                backgroundColor: Colors.grey.shade300,
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 120,
                      height: 14,
                      color: Colors.grey.shade300,
                    ),
                    const SizedBox(height: 4),
                    Container(
                      width: 80,
                      height: 12,
                      color: Colors.grey.shade300,
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Container(
            width: double.infinity,
            height: 16,
            color: Colors.grey.shade300,
          ),
          const SizedBox(height: 8),
          Container(
            width: 200,
            height: 16,
            color: Colors.grey.shade300,
          ),
          const SizedBox(height: 16),
          Container(
            width: double.infinity,
            height: 200,
            color: Colors.grey.shade300,
            // border: BorderRadius.circular(12),
          ),
          const SizedBox(height: 16),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              _buildShimmerAction(),
              _buildShimmerAction(),
              _buildShimmerAction(),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildShimmerAction() {
    return Row(
      children: [
        Container(
          width: 20,
          height: 20,
          color: Colors.grey.shade300,
        ),
        const SizedBox(width: 6),
        Container(
          width: 30,
          height: 14,
          color: Colors.grey.shade300,
        ),
      ],
    );
  }
}

class CommunityPostItem extends StatelessWidget {
  final dynamic post;
  final VoidCallback onLike;
  final VoidCallback onComment;
  final VoidCallback onShare;

  const CommunityPostItem({
    super.key,
    required this.post,
    required this.onLike,
    required this.onComment,
    required this.onShare,
  });

  @override
  Widget build(BuildContext context) {
    final user = post['user'] ?? {};
    final images = post['images'] ?? [];
    final isLiked = (post['likes'] ?? []).isNotEmpty;
    final likeCount = post['like_count'] ?? 0;
    final commentCount = post['comment_count'] ?? 0;
    final viewCount = post['view_count'] ?? 0;

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      decoration: BoxDecoration(
        color: AppTheme.background,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: Colors.grey.shade100,
          width: 1,
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.03),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header dengan user info
          _PostHeader(user: user, createdAt: post['created_at']),
          
          // Konten post
          if (post['title'] != null && post['title'].isNotEmpty) 
            _PostTitle(title: post['title']),
          
          if (post['content'] != null && post['content'].isNotEmpty)
            _PostContent(content: post['content']),
          
          // Gambar post
          if (images.isNotEmpty) 
            _PostImages(images: images),
          
          // Stats (views, dll)
          _PostStats(
            viewCount: viewCount,
            likeCount: likeCount,
            commentCount: commentCount,
          ),
          
          // Action buttons
          _PostActions(
            isLiked: isLiked,
            likeCount: likeCount,
            commentCount: commentCount,
            onLike: onLike,
            onComment: onComment,
            onShare: onShare,
          ),
        ],
      ),
    );
  }
}

class _PostHeader extends StatelessWidget {
  final dynamic user;
  final String? createdAt;

  const _PostHeader({required this.user, this.createdAt});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          // Avatar user
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: AppTheme.primary.withOpacity(0.1),
              shape: BoxShape.circle,
            ),
            child: user['avatar_url'] != null 
                ? CircleAvatar(
                    backgroundImage: NetworkImage(user['avatar_url']),
                  )
                : Icon(
                    Icons.person_rounded,
                    color: AppTheme.primary,
                    size: 20,
                  ),
          ),
          const SizedBox(width: 12),
          
          // User info
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  user['nama_lengkap'] ?? 'Anonymous',
                  style: AppTheme.textTheme.bodyMedium?.copyWith(
                    fontWeight: FontWeight.w600,
                    fontSize: 15,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  _formatDate(createdAt),
                  style: AppTheme.textTheme.labelSmall?.copyWith(
                    color: Colors.grey.shade500,
                    fontSize: 11,
                  ),
                ),
              ],
            ),
          ),
          
          // More options
          IconButton(
            onPressed: () {
              // Show more options
            },
            icon: Icon(
              Icons.more_horiz_rounded,
              color: Colors.grey.shade500,
              size: 20,
            ),
          ),
        ],
      ),
    );
  }

  String _formatDate(String? dateString) {
    if (dateString == null) return '';
    try {
      final date = DateTime.parse(dateString).toLocal();
      final now = DateTime.now();
      final difference = now.difference(date);
      
      if (difference.inMinutes < 1) return 'Baru saja';
      if (difference.inHours < 1) return '${difference.inMinutes}m';
      if (difference.inDays < 1) return '${difference.inHours}j';
      if (difference.inDays < 7) return '${difference.inDays}h';
      
      return '${date.day}/${date.month}/${date.year}';
    } catch (e) {
      return '';
    }
  }
}

class _PostTitle extends StatelessWidget {
  final String title;

  const _PostTitle({required this.title});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
      child: Text(
        title,
        style: AppTheme.textTheme.bodyLarge?.copyWith(
          fontWeight: FontWeight.w700,
          fontSize: 16,
        ),
      ),
    );
  }
}

class _PostContent extends StatelessWidget {
  final String content;

  const _PostContent({required this.content});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
      child: Text(
        content,
        style: AppTheme.textTheme.bodyMedium?.copyWith(
          fontSize: 14,
          height: 1.4,
        ),
      ),
    );
  }
}

class _PostImages extends StatelessWidget {
  final List<dynamic> images;

  const _PostImages({required this.images});

  @override
  Widget build(BuildContext context) {
    if (images.isEmpty) return const SizedBox.shrink();

    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(12),
        child: Image.network(
          images.first['image_url'],
          width: double.infinity,
          height: 200,
          fit: BoxFit.cover,
          loadingBuilder: (context, child, loadingProgress) {
            if (loadingProgress == null) return child;
            return Container(
              height: 200,
              color: Colors.grey.shade200,
              child: Center(
                child: CircularProgressIndicator(
                  value: loadingProgress.expectedTotalBytes != null
                      ? loadingProgress.cumulativeBytesLoaded / 
                        loadingProgress.expectedTotalBytes!
                      : null,
                ),
              ),
            );
          },
          errorBuilder: (context, error, stackTrace) {
            return Container(
              height: 200,
              color: Colors.grey.shade200,
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    Icons.error_outline_rounded,
                    color: Colors.grey.shade400,
                    size: 40,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Gagal memuat gambar',
                    style: TextStyle(
                      color: Colors.grey.shade500,
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }
}

class _PostStats extends StatelessWidget {
  final int viewCount;
  final int likeCount;
  final int commentCount;

  const _PostStats({
    required this.viewCount,
    required this.likeCount,
    required this.commentCount,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Row(
        children: [
          if (likeCount > 0) _buildStatItem('$likeCount', Icons.favorite_rounded),
          if (commentCount > 0) _buildStatItem('$commentCount', Icons.comment_rounded),
          const Spacer(),
          _buildStatItem('$viewCount dilihat', Icons.remove_red_eye_rounded),
        ],
      ),
    );
  }

  Widget _buildStatItem(String text, IconData icon) {
    return Row(
      children: [
        Icon(
          icon,
          size: 14,
          color: Colors.grey.shade500,
        ),
        const SizedBox(width: 4),
        Text(
          text,
          style: AppTheme.textTheme.labelSmall?.copyWith(
            color: Colors.grey.shade600,
            fontSize: 12,
          ),
        ),
        const SizedBox(width: 12),
      ],
    );
  }
}

class _PostActions extends StatelessWidget {
  final bool isLiked;
  final int likeCount;
  final int commentCount;
  final VoidCallback onLike;
  final VoidCallback onComment;
  final VoidCallback onShare;

  const _PostActions({
    required this.isLiked,
    required this.likeCount,
    required this.commentCount,
    required this.onLike,
    required this.onComment,
    required this.onShare,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(top: 8),
      padding: const EdgeInsets.symmetric(horizontal: 8),
      child: Row(
        children: [
          Expanded(
            child: _ActionButton(
              icon: isLiked ? Icons.favorite_rounded : Icons.favorite_outline_rounded,
              label: 'Suka',
              isActive: isLiked,
              count: likeCount,
              onTap: onLike,
            ),
          ),
          Expanded(
            child: _ActionButton(
              icon: Icons.comment_outlined,
              label: 'Komentar',
              count: commentCount,
              onTap: onComment,
            ),
          ),
          Expanded(
            child: _ActionButton(
              icon: Icons.share_outlined,
              label: 'Bagikan',
              onTap: onShare,
            ),
          ),
        ],
      ),
    );
  }
}

class _ActionButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool isActive;
  final int? count;
  final VoidCallback onTap;

  const _ActionButton({
    required this.icon,
    required this.label,
    this.isActive = false,
    this.count,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(8),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 10),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                icon,
                size: 18,
                color: isActive ? Colors.red : Colors.grey.shade600,
              ),
              const SizedBox(width: 6),
              Text(
                label,
                style: AppTheme.textTheme.labelSmall?.copyWith(
                  color: isActive ? Colors.red : Colors.grey.shade600,
                  fontSize: 12,
                  fontWeight: FontWeight.w500,
                ),
              ),
              if (count != null && count! > 0) ...[
                const SizedBox(width: 4),
                Text(
                  '($count)',
                  style: AppTheme.textTheme.labelSmall?.copyWith(
                    color: isActive ? Colors.red : Colors.grey.shade500,
                    fontSize: 11,
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}