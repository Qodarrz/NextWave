import 'package:flutter/material.dart';
import 'home.dart';
import 'event.dart';
import 'scanqr.dart';
import 'komunitas.dart';
import 'notifikasi.dart';
import 'komunitas_detail.dart';

class MainPage extends StatefulWidget {
  const MainPage({super.key});

  @override
  State<MainPage> createState() => _MainPageState();
}

class _MainPageState extends State<MainPage> {
  int _currentIndex = 0;

  final List<String> _paths = [
    '/home',
    '/event',
    '/scanqr',
    '/komunitas',
    '/notifikasi',
  ];

  // Method untuk navigate ke ScanQRPage sebagai full page
  void _navigateToScanQR(BuildContext context) {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => const ScanQRPage()),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      body: Stack(
        children: [
          // Konten utama
          Positioned.fill(
            child: Navigator(
              key: GlobalKey<NavigatorState>(),
              initialRoute: _paths[_currentIndex],
              onGenerateRoute: (RouteSettings settings) {
                Widget page;
                switch (settings.name) {
                  case '/home':
                    page = const HomePage();
                    break;
                  case '/event':
                    page = const EventPage();
                    break;
                  case '/scanqr':
                    page = const ScanQRPage(); // Ini tetap untuk bottom nav
                    break;
                  case '/komunitas':
                    page = const KomunitasPage();
                    break;
                  case '/komunitas/:id':
                    final id = settings.arguments as String;
                    page = KomunitasDetailPage(id: id);
                    break;
                  case '/notifikasi':
                    page = const NotifikasiPage();
                    break;
                  default:
                    page = const HomePage();
                }
                return MaterialPageRoute(builder: (_) => page, settings: settings);
              },
            ),
          ),

          // Bottom nav background dengan borderRadius + shadow
          Positioned(
            left: 16,
            right: 16,
            bottom: 16,
            child: Container(
              height: 70 + MediaQuery.of(context).padding.bottom,
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.95),
                borderRadius: BorderRadius.circular(20),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.15),
                    blurRadius: 15,
                    offset: const Offset(0, -4),
                  ),
                ],
              ),
              padding: EdgeInsets.only(
                bottom: MediaQuery.of(context).padding.bottom,
                top: 8,
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: [
                  _buildNavItem(0, Icons.home_outlined, Icons.home),
                  _buildNavItem(1, Icons.event_outlined, Icons.event),
                  SizedBox(width: 70), // ruang untuk QR button
                  _buildNavItem(3, Icons.article_outlined, Icons.article),
                  _buildNavItem(4, Icons.notifications_outlined, Icons.notifications),
                ],
              ),
            ),
          ),

          // Floating QR button - UPDATED
          Positioned(
            bottom: MediaQuery.of(context).padding.bottom + 25,
            left: MediaQuery.of(context).size.width / 2 - 35,
            child: GestureDetector(
              onTap: () {
                _navigateToScanQR(context); // Panggil method navigate
              },
              child: Container(
                width: 70,
                height: 70,
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFF6C40E4), Color(0xFF8B5CF6)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  shape: BoxShape.circle,
                  border: Border.all(
                    color: Colors.white,
                    width: 5,
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: const Color(0xFF6C40E4).withOpacity(0.5),
                      blurRadius: 20,
                      offset: const Offset(0, 8),
                      spreadRadius: 2,
                    ),
                    BoxShadow(
                      color: Colors.black.withOpacity(0.3),
                      blurRadius: 15,
                      offset: const Offset(0, 5),
                    ),
                  ],
                ),
                child: Center(
                  child: Icon(
                    Icons.qr_code_scanner,
                    color: Colors.white,
                    size: 32,
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildNavItem(int index, IconData outlineIcon, IconData filledIcon) {
    bool isActive = _currentIndex == index;

    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: () {
          setState(() {
            _currentIndex = index;
          });
        },
        borderRadius: BorderRadius.circular(16),
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 300),
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            border: Border.all(
              color: Colors.white,
              width: isActive ? 2 : 1,
            ),
            color: isActive
                ? const Color(0xFF6C40E4).withOpacity(0.15)
                : Colors.transparent,
          ),
          child: Icon(
            isActive ? filledIcon : outlineIcon,
            color: isActive ? const Color(0xFF6C40E4) : Colors.grey.shade600,
            size: 28,
          ),
        ),
      ),
    );
  }
}