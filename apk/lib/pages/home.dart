import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';
import 'package:NeoWest/components/Home/welcome_section.dart';
import 'package:NeoWest/components/Home/featured_events_section.dart';
import 'package:NeoWest/components/Home/latest_articles_section.dart';

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.background,
      body: const _HomeContent(),
    );
  }
}

class _HomeContent extends StatelessWidget {
  const _HomeContent();

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: EdgeInsets.zero,

      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SizedBox(height: 32),
          const WelcomeSection(),
          const SizedBox(height: 32),
          const FeaturedEventsSection(),
          const SizedBox(height: 32),
          const CommunitySection(),
        ],
      ),
    );
  }
}
