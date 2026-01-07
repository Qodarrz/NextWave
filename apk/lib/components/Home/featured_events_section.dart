import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';
import 'package:NeoWest/components/Home/section_header.dart';
import 'package:NeoWest/components/Home/event_card.dart';
import 'package:NeoWest/components/Home/event_api_service.dart';

class FeaturedEventsSection extends StatefulWidget {
  const FeaturedEventsSection({super.key});

  @override
  State<FeaturedEventsSection> createState() => _FeaturedEventsSectionState();
}

class _FeaturedEventsSectionState extends State<FeaturedEventsSection> {
  final EventApiService _apiService = EventApiService();
  List<dynamic> _events = [];
  List<dynamic> _categories = [];
  bool _isLoading = true;
  bool _hasError = false;
  int _selectedCategoryId = 0;

  @override
  void initState() {
    super.initState();
    _fetchEventsAndCategories();
  }

  Future<void> _fetchEventsAndCategories() async {
    try {
      final results = await _apiService.fetchEventsAndCategories();
      setState(() {
        _events = results['events'] ?? [];
        _categories = results['categories'] ?? [];
        _isLoading = false;
        _hasError = false;
      });
    } catch (e) {
      setState(() {
        _hasError = true;
        _isLoading = false;
      });
    }
  }

  List<dynamic> get _filteredEvents {
    if (_selectedCategoryId == 0) return _events;
    return _events.where((event) => event['kategori_id'] == _selectedCategoryId).toList();
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SectionHeader(
            title: "Event Terbaru", 
            onSeeAllPressed: () {},
          ),
          const SizedBox(height: 16),
          
          _buildCategoriesFilter(),
          const SizedBox(height: 16),
          
          if (_isLoading) _buildLoadingState(),
          if (_hasError) _buildErrorState(),
          if (!_isLoading && !_hasError) _buildEventsList(),
        ],
      ),
    );
  }

  Widget _buildCategoriesFilter() {
    if (_categories.isEmpty) return const SizedBox();
    
    return SizedBox(
      height: 40,
      child: ListView(
        scrollDirection: Axis.horizontal,
        children: [
          _buildCategoryItem(
            id: 0,
            title: "Semua",
            icon: Icons.widgets_rounded,
            isActive: _selectedCategoryId == 0,
          ),
          const SizedBox(width: 8),
          ..._categories.map((category) => 
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: _buildCategoryItem(
                id: category['id'],
                title: category['nama_kategori'],
                icon: _getCategoryIcon(category['slug']),
                isActive: _selectedCategoryId == category['id'],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCategoryItem({
    required int id,
    required String title,
    required IconData icon,
    required bool isActive,
  }) {
    return GestureDetector(
      onTap: () => setState(() => _selectedCategoryId = id),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          gradient: isActive ? LinearGradient(
            colors: [AppTheme.primary, AppTheme.primary.withOpacity(0.8)],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ) : null,
          color: isActive ? null : Colors.transparent,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: isActive ? AppTheme.primary : Colors.grey.shade300,
            width: isActive ? 0 : 1,
          ),
          boxShadow: isActive ? [
            BoxShadow(
              color: AppTheme.primary.withOpacity(0.3),
              blurRadius: 8,
              offset: const Offset(0, 4),
            ),
          ] : null,
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              color: isActive ? AppTheme.textSecondary : AppTheme.textPrimary,
              size: 16,
            ),
            const SizedBox(width: 6),
            Text(
              title,
              style: AppTheme.textTheme.bodyMedium?.copyWith(
                color: isActive ? AppTheme.textSecondary : AppTheme.textPrimary,
                fontWeight: FontWeight.w500,
                fontSize: 13,
              ),
            ),
          ],
        ),
      ),
    );
  }

  IconData _getCategoryIcon(String slug) {
    switch (slug) {
      case 'pelajaran': return Icons.school_rounded;
      case 'olahraga': return Icons.sports_soccer_rounded;
      case 'musik': return Icons.music_note_rounded;
      case 'seni': return Icons.palette_rounded;
      case 'teknologi': return Icons.computer_rounded;
      default: return Icons.event_rounded;
    }
  }

  Widget _buildLoadingState() {
    return SizedBox(
      height: 200,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        itemCount: 3,
        itemBuilder: (context, index) => _buildEventShimmer(),
      ),
    );
  }

  Widget _buildErrorState() {
    return Container(
      height: 200,
      decoration: BoxDecoration(
        color: Colors.grey.shade50,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.grey.shade200),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.error_outline_rounded, color: Colors.grey.shade400, size: 48),
          const SizedBox(height: 16),
          Text('Gagal memuat event', style: AppTheme.textTheme.bodyMedium),
          const SizedBox(height: 8),
          ElevatedButton(
            onPressed: _fetchEventsAndCategories,
            style: ElevatedButton.styleFrom(
              backgroundColor: AppTheme.primary,
              foregroundColor: AppTheme.textSecondary,
            ),
            child: const Text('Coba Lagi'),
          ),
        ],
      ),
    );
  }

  Widget _buildEventsList() {
    if (_filteredEvents.isEmpty) return _buildEmptyState();

    return SizedBox(
      height: 220,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        itemCount: _filteredEvents.length,
        itemBuilder: (context, index) {
          return Padding(
            padding: EdgeInsets.only(
              right: index == _filteredEvents.length - 1 ? 0 : 12,
            ),
            child: EventCard(event: _filteredEvents[index]),
          );
        },
      ),
    );
  }

  Widget _buildEmptyState() {
    return Container(
      height: 200,
      decoration: BoxDecoration(
        color: Colors.grey.shade50,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.grey.shade200),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.event_available_rounded, color: Colors.grey.shade400, size: 48),
          const SizedBox(height: 16),
          Text('Tidak ada event', style: AppTheme.textTheme.bodyMedium),
          const SizedBox(height: 4),
          Text('Coba kategori lain atau lihat nanti', 
               style: AppTheme.textTheme.labelSmall),
        ],
      ),
    );
  }

  Widget _buildEventShimmer() {
    return Container(
      width: 160,
      margin: const EdgeInsets.only(right: 12),
      decoration: BoxDecoration(
        color: Colors.grey.shade100,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            height: 100,
            decoration: BoxDecoration(
              color: Colors.grey.shade300,
              borderRadius: const BorderRadius.only(
                topLeft: Radius.circular(12),
                topRight: Radius.circular(12),
              ),
            ),
          ),
          const Padding(
            padding: EdgeInsets.all(12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                ShimmerBox(width: double.infinity, height: 14),
                SizedBox(height: 8),
                ShimmerBox(width: 60, height: 12),
                SizedBox(height: 6),
                ShimmerBox(width: 80, height: 12),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class ShimmerBox extends StatelessWidget {
  final double width;
  final double height;

  const ShimmerBox({super.key, required this.width, required this.height});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: width,
      height: height,
      decoration: BoxDecoration(
        color: Colors.grey.shade300,
        borderRadius: BorderRadius.circular(4),
      ),
    );
  }
}