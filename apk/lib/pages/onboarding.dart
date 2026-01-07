import 'package:NeoWest/helpers/theme_global.dart';
import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:shared_preferences/shared_preferences.dart';

class ConcentricAnimationOnboarding extends StatefulWidget {
  const ConcentricAnimationOnboarding({super.key});

  @override
  State<ConcentricAnimationOnboarding> createState() =>
      _ConcentricAnimationOnboardingState();
}

class _ConcentricAnimationOnboardingState
    extends State<ConcentricAnimationOnboarding> {
  final PageController _pageController = PageController();
  int _currentIndex = 0;

  final List<PageData> _pages = const [
    PageData(
      imagePath: "assets/image/onboard1.png",
      title: "Discover Exciting Events \n Near You",
      subtitle:
          "Temukan berbagai acara seru mulai dari konser, pameran, workshop, hingga festival yang diselenggarakan di sekitar lokasi Anda. Jelajahi beragam pilihan yang sesuai dengan minat dan jadwal Anda.",
    ),
    PageData(
      imagePath: "assets/image/onboard2.png",
      title: "Book Your Tickets Easily \n and Quickly",
      subtitle:
          "Pesan tiket dengan proses yang aman, praktis, dan tanpa ribet. Pilih kategori tiket sesuai kebutuhan Anda, nikmati berbagai metode pembayaran, dan pastikan tempat Anda sebelum kehabisan.",
    ),
    PageData(
      icon: Icons.emoji_events_outlined,
      title: "Enjoy the Experience \n to the Fullest",
      subtitle:
          "Rasakan momen berharga bersama teman, keluarga, atau orang tersayang. Jadikan setiap acara sebagai pengalaman yang tak terlupakan dengan kemudahan akses dan kenyamanan penuh.",
    ),
  ];

  void _navigateToLogin() => Navigator.pushReplacementNamed(context, '/login');
  void _navigateToMain() => Navigator.pushReplacementNamed(context, '/main');

  void _nextPage() {
    if (_currentIndex < _pages.length - 1) {
      _pageController.nextPage(
        duration: const Duration(milliseconds: 500),
        curve: Curves.easeInOut,
      );
    } else {
      _navigateToLogin();
    }
  }

  @override
  Widget build(BuildContext context) {
    final size = MediaQuery.of(context).size;

    return Scaffold(
      body: Stack(
        children: [
          // Main Content
          _buildPageView(),

          // Skip Button
          _buildSkipButton(),

          // Navigation
          _buildNavigationControls(size),

          // Page Indicator
          _buildPageIndicator(),
        ],
      ),
    );
  }

  Widget _buildPageView() {
    return PageView.builder(
      controller: _pageController,
      itemCount: _pages.length,
      onPageChanged: (index) => setState(() => _currentIndex = index),
      itemBuilder: (context, index) {
        return Padding(
          padding: const EdgeInsets.only(bottom: 40), // Naik ke atas
          child: OnboardingPage(
            page: _pages[index],
            isLastPage: index == _pages.length - 1,
            onStartPressed: _navigateToLogin,
          ),
        );
      },
    );
  }

  Widget _buildSkipButton() {
    return Positioned(
      top: MediaQuery.of(context).padding.top + 16,
      right: 16,
      child: Container(
        decoration: BoxDecoration(
          color: AppTheme.primary,
          borderRadius: BorderRadius.circular(20),
        ),
        child: TextButton(
          onPressed: _navigateToMain,
          style: TextButton.styleFrom(
            padding: EdgeInsets.zero, // hapus padding bawaan
            minimumSize: const Size(0, 0), // biar nggak maksa tinggi/lebar
            tapTargetSize:
                MaterialTapTargetSize.shrinkWrap, // biar kecil sesuai konten
          ),
          child: Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: 16,
              vertical: 8,
            ), // custom tipis
            child: Text(
              "Skip",
              style: AppTheme.textTheme.bodyMedium?.copyWith(
                color: AppTheme.textSecondary,
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildNavigationControls(Size size) {
    return Positioned(
      right: 20,
      bottom: 40,
      child: AnimatedSwitcher(
        duration: const Duration(milliseconds: 300),
        child: _currentIndex < _pages.length - 1
            ? FloatingActionButton(
                key: const ValueKey('next_button'),
                onPressed: _nextPage,
                backgroundColor: AppTheme.primary,
                elevation: 4,
                child: Icon(
                  Icons.arrow_forward_rounded,
                  size: size.width * 0.07,
                  color: Colors.white,
                ),
              )
            : const SizedBox.shrink(),
      ),
    );
  }

  Widget _buildPageIndicator() {
    // kalau last page -> return kosong
    if (_currentIndex == _pages.length - 1) {
      return const SizedBox.shrink();
    }

    return Positioned(
      bottom: 100,
      left: 0,
      right: 0,
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: List.generate(
          _pages.length,
          (index) => AnimatedContainer(
            duration: const Duration(milliseconds: 300),
            width: _currentIndex == index ? 24 : 8,
            height: 8,
            margin: const EdgeInsets.symmetric(horizontal: 4),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(4),
              color: _currentIndex == index
                  ? AppTheme.primary
                  : AppTheme.textPrimary.withOpacity(0.3),
            ),
          ),
        ),
      ),
    );
  }

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }
}

class OnboardingPage extends StatelessWidget {
  final PageData page;
  final bool isLastPage;
  final VoidCallback? onStartPressed;

  const OnboardingPage({
    super.key,
    required this.page,
    required this.isLastPage,
    this.onStartPressed,
  });

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Column(
        children: [
          // Main Content
          Expanded(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 24),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  // Animated Icon
                  _buildAnimatedIcon(),
                  const SizedBox(height: 32),

                  // Title
                  _buildTitle(),
                  const SizedBox(height: 12),

                  // Subtitle
                  _buildSubtitle(),
                ],
              ),
            ),
          ),

          // Login Section (only on last page)
          if (isLastPage) _buildLoginSection(),
        ],
      ),
    );
  }

  Widget _buildAnimatedIcon() {
    // Kalau ada imagePath → langsung tampilkan Image
    if (page.imagePath != null) {
      return Image.asset(
        page.imagePath!,
        width: 250, // bisa diatur sesuai desain
        height: 250,
        fit: BoxFit.contain,
      );
    }

    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            AppTheme.primary.withOpacity(0.9),
            AppTheme.primary.withOpacity(0.7),
          ],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        shape: BoxShape.circle,
        boxShadow: [
          BoxShadow(
            color: AppTheme.primary.withOpacity(0.3),
            blurRadius: 15,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Icon(page.icon, size: 64, color: Colors.white),
    );
  }

  Widget _buildTitle() {
    return Text(
      page.title,
      textAlign: TextAlign.center,
      style: AppTheme.textTheme.displayLarge?.copyWith(
        color: AppTheme.textPrimary,
        fontSize: 28,
      ),
    );
  }

  Widget _buildSubtitle() {
    return Text(
      page.subtitle,
      textAlign: TextAlign.center,
      style: AppTheme.textTheme.bodyLarge?.copyWith(
        color: AppTheme.textThirdy,
        fontSize: 16,
      ),
    );
  }

  Widget _buildLoginSection() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(24, 0, 24, 40),
      child: Column(
        children: [
          // Sign In Button
          SizedBox(
            width: double.infinity,
            height: 56,
            child: ElevatedButton(
              onPressed: () async {
                // Simpan status onboarding selesai
                final prefs = await SharedPreferences.getInstance();
                await prefs.setBool('onboarding_done', true);

                // Lanjut ke login
                if (onStartPressed != null) {
                  onStartPressed!();
                }
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: AppTheme.primary,
                foregroundColor: Colors.white,
                elevation: 2,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
                shadowColor: AppTheme.primary.withOpacity(0.3),
              ),
              child: Text(
                "Get Started",
                style: AppTheme.textTheme.displayMedium?.copyWith(
                  color: Colors.white,
                ),
              ),
            ),
          ),
          const SizedBox(height: 16),

          // Divider
          Row(
            children: [
              Expanded(
                child: Divider(color: AppTheme.textPrimary.withOpacity(0.2)),
              ),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 12),
                child: Text(
                  "OR",
                  style: TextStyle(
                    color: AppTheme.textPrimary.withOpacity(0.5),
                    fontSize: 12,
                  ),
                ),
              ),
              Expanded(
                child: Divider(color: AppTheme.textPrimary.withOpacity(0.2)),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Google Sign In Button
          SocialLoginButton(
            onPressed: () {},
            text: "Continue with Google",
            icon: SvgPicture.string(googleIcon, height: 20, width: 20),
          ),
        ],
      ),
    );
  }
}

class SocialLoginButton extends StatelessWidget {
  final VoidCallback onPressed;
  final String text;
  final Widget icon;

  const SocialLoginButton({
    super.key,
    required this.onPressed,
    required this.text,
    required this.icon,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: double.infinity,
      height: 56,
      child: OutlinedButton(
        onPressed: onPressed,
        style: OutlinedButton.styleFrom(
          backgroundColor: Colors.transparent,
          foregroundColor: AppTheme.textPrimary,
          side: BorderSide(color: AppTheme.textPrimary.withOpacity(0.2)),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
          elevation: 0,
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            icon,
            const SizedBox(width: 12),
            Text(
              text,
              style: AppTheme.textTheme.displayMedium?.copyWith(
                color: AppTheme.textThirdy,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class PageData {
  final IconData? icon;
  final String? imagePath;
  final String title;
  final String subtitle;

  const PageData({
    this.icon,
    this.imagePath,
    required this.title,
    required this.subtitle,
  });
}

const String googleIcon =
    '''<svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px"
	 viewBox="0 0 512 512" style="enable-background:new 0 0 512 512;" xml:space="preserve">
<path style="fill:#FBBB00;" d="M113.47,309.408L95.648,375.94l-65.139,1.378C11.042,341.211,0,299.9,0,256
	c0-42.451,10.324-82.483,28.624-117.732h0.014l57.992,10.632l25.404,57.644c-5.317,15.501-8.215,32.141-8.215,49.456
	C103.821,274.792,107.225,292.797,113.47,309.408z"/>
<path style="fill:#518EF8;" d="M507.527,208.176C510.467,223.662,512,239.655,512,256c0,18.328-1.927,36.206-5.598,53.451
	c-12.462,58.683-45.025,109.925-90.134,146.187l-0.014-0.014l-73.044-3.727l-10.338-64.535
	c29.932-17.554,53.324-45.025,65.646-77.911h-136.89V208.176h138.887L507.527,208.176L507.527,208.176z"/>
<path style="fill:#28B446;" d="M416.253,455.624l0.014,0.014C372.396,490.901,316.666,512,256,512
	c-97.491,0-182.252-54.491-225.491-134.681l82.961-67.91c21.619,57.698,77.278,98.771,142.53,98.771
	c28.047,0,54.323-7.582,76.87-20.818L416.253,455.624z"/>
<path style="fill:#F14336;" d="M419.404,58.936l-82.933,67.896c-23.335-14.586-50.919-23.012-80.471-23.012
	c-66.729,0-123.429,42.957-143.965,102.724l-83.397-68.276h-0.014C71.23,56.123,157.06,0,256,0
	C318.115,0,375.068,22.126,419.404,58.936z"/>
</svg>''';
