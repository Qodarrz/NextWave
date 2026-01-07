import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';

class CategoryFilter extends StatelessWidget {
  final List<dynamic> categories;
  final int selectedCategoryId;
  final Function(int) onCategorySelected;
  final bool isLoading;

  const CategoryFilter({
    super.key,
    required this.categories,
    required this.selectedCategoryId,
    required this.onCategorySelected,
    required this.isLoading,
  });

  @override
  Widget build(BuildContext context) {
    if (categories.isEmpty && !isLoading) return const SizedBox();

    return SizedBox(
      height: 50,
      child: ListView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 16),
        children: [
          _buildFilterChip(
            id: 0,
            title: "Semua",
            icon: Icons.widgets_rounded,
            isActive: selectedCategoryId == 0,
          ),
          const SizedBox(width: 8),
          ...categories.map(
            (category) => Padding(
              padding: const EdgeInsets.only(right: 8),
              child: _buildFilterChip(
                id: category['id'],
                title: category['nama_kategori'],
                icon: _getCategoryIcon(category['slug']),
                isActive: selectedCategoryId == category['id'],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFilterChip({
    required int id,
    required String title,
    required IconData icon,
    required bool isActive,
  }) {
    return FilterChip(
      label: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            icon,
            size: 16,
            color: isActive ? Colors.white : AppTheme.primary,
          ),
          const SizedBox(width: 6),
          Text(
            title,
            style: TextStyle(
              color: isActive ? Colors.white : AppTheme.textPrimary,
              fontSize: 13,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
      selected: isActive,
      backgroundColor: Colors.white,
      selectedColor: AppTheme.primary,
      checkmarkColor: Colors.white,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: BorderSide(
          color: isActive ? AppTheme.primary : Colors.grey.shade300,
          width: 1,
        ),
      ),
      onSelected: (_) => onCategorySelected(id),
      elevation: isActive ? 2 : 0,
      shadowColor: AppTheme.primary.withOpacity(0.3),
    );
  }

  IconData _getCategoryIcon(String slug) {
    switch (slug) {
      case 'pelajaran':
        return Icons.school_rounded;
      case 'olahraga':
        return Icons.sports_soccer_rounded;
      case 'musik':
        return Icons.music_note_rounded;
      case 'seni':
        return Icons.palette_rounded;
      case 'teknologi':
        return Icons.computer_rounded;
      default:
        return Icons.event_rounded;
    }
  }
}