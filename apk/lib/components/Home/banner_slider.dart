import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';

class BannerSlider extends StatefulWidget {
  const BannerSlider({super.key});

  @override
  State<BannerSlider> createState() => _BannerSliderState();
}

class _BannerSliderState extends State<BannerSlider> {
  final PageController _pageController = PageController();
  int _currentPage = 0;

  final List<Map<String, dynamic>> _banners = [
    {
      'title': '20% OFF',
      'subtitle': 'Special Promo Today!',
      'buttonText': 'Shop now',
      'backgroundGradient': [
        Color(0xFF00C2FF),
        Color(0xFF00E5FF),
      ],
      'brandText': 'NIKE',
      'imageUrl':
          'https://via.placeholder.com/120x120/00C2FF/FFFFFF?text=Nike',
    },
    {
      'title': 'NEW ARRIVAL',
      'subtitle': 'Latest Collection 2024',
      'buttonText': 'Explore',
      'backgroundGradient': [
        Color(0xFFFF6B6B),
        Color(0xFFFF8E8E),
      ],
      'brandText': 'ADIDAS',
      'imageUrl':
          'https://via.placeholder.com/120x120/FF6B6B/FFFFFF?text=Adidas',
    },
    {
      'title': 'SUMMER SALE',
      'subtitle': 'Up to 50% Discount',
      'buttonText': 'Buy now',
      'backgroundGradient': [
        Color(0xFF4CAF50),
        Color(0xFF66BB6A),
      ],
      'brandText': 'PUMA',
      'imageUrl':
          'https://via.placeholder.com/120x120/4CAF50/FFFFFF?text=Puma',
    },
  ];

  @override
  void initState() {
    super.initState();
    // Auto slide every 5 seconds
    _startAutoSlide();
  }

  void _startAutoSlide() {
    Future.delayed(Duration(seconds: 5), () {
      if (_pageController.hasClients) {
        int nextPage = _currentPage + 1;
        if (nextPage >= _banners.length) {
          nextPage = 0;
        }
        _pageController.animateToPage(
          nextPage,
          duration: Duration(milliseconds: 500),
          curve: Curves.easeInOut,
        );
        _startAutoSlide();
      }
    });
  }

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        // Banner Slider
        Container(
          height: 160,
          child: PageView.builder(
            controller: _pageController,
            itemCount: _banners.length,
            onPageChanged: (int page) {
              setState(() {
                _currentPage = page;
              });
            },
            itemBuilder: (context, index) {
              final banner = _banners[index];
              return _buildBannerItem(banner);
            },
          ),
        ),

        // Indicator dots
        const SizedBox(height: 12),
        _buildDots(),
      ],
    );
  }

  Widget _buildBannerItem(Map<String, dynamic> banner) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 0), // Full width
      child: Container(
        margin: const EdgeInsets.symmetric(horizontal: 24), // Inner spacing
        decoration: BoxDecoration(
          gradient: LinearGradient(
            colors: banner['backgroundGradient'] as List<Color>,
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
          borderRadius: BorderRadius.circular(16),
        ),
        child: Stack(
          children: [
            // Brand text background
            Positioned(
              right: 20,
              top: 20,
              bottom: 20,
              child: RotatedBox(
                quarterTurns: 1,
                child: Text(
                  banner['brandText'] as String,
                  style: TextStyle(
                    fontFamily: 'SFProDisplay',
                    fontSize: 60,
                    fontWeight: FontWeight.w900,
                    color: Colors.white.withOpacity(0.2),
                  ),
                ),
              ),
            ),

            // Product image
            Positioned(
              right: 40,
              top: 20,
              bottom: 20,
              child: Container(
                width: 120,
                decoration: BoxDecoration(
                  image: DecorationImage(
                    image: NetworkImage(banner['imageUrl'] as String),
                    fit: BoxFit.contain,
                  ),
                ),
              ),
            ),

            // Content
            Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    banner['title'] as String,
                    style: AppTheme.textTheme.displayLarge?.copyWith(
                      color: AppTheme.textSecondary,
                      fontSize: 24,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    banner['subtitle'] as String,
                    style: AppTheme.textTheme.bodyLarge?.copyWith(
                      color: AppTheme.textSecondary.withOpacity(0.9),
                      fontSize: 14,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  const Spacer(),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 20,
                      vertical: 10,
                    ),
                    decoration: BoxDecoration(
                      color: AppTheme.textSecondary,
                      borderRadius: BorderRadius.circular(20),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withOpacity(0.1),
                          blurRadius: 8,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    child: Text(
                      banner['buttonText'] as String,
                      style: AppTheme.textTheme.labelLarge?.copyWith(
                        color: AppTheme.primary,
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDots() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: List.generate(
        _banners.length,
        (index) => GestureDetector(
          onTap: () {
            _pageController.animateToPage(
              index,
              duration: Duration(milliseconds: 500),
              curve: Curves.easeInOut,
            );
          },
          child: Container(
            width: 8,
            height: 8,
            margin: const EdgeInsets.symmetric(horizontal: 4),
            decoration: BoxDecoration(
              color: _currentPage == index
                  ? AppTheme.primary
                  : Colors.grey.shade300,
              shape: BoxShape.circle,
            ),
          ),
        ),
      ),
    );
  }
}