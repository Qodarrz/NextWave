import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';

class SectionHeader extends StatelessWidget {
  final String title;
  final VoidCallback onSeeAllPressed;

  const SectionHeader({
    super.key,
    required this.title,
    required this.onSeeAllPressed,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        _buildSectionTitle(title),
        TextButton(
          onPressed: onSeeAllPressed,
          child: Text(
            "Lihat Semua",
            style: AppTheme.textTheme.titleSmall?.copyWith(
              color: AppTheme.primary,
            ),
          ),
        ),
      ],
    );
  }
}

Widget _buildSectionTitle(String title) {
  return Text(
    title,
    style: AppTheme.textTheme.displayMedium?.copyWith(
      fontSize: 20,
      color: AppTheme.textPrimary,
    ),
  );
}