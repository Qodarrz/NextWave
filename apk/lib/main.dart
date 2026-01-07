import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';

// IMPORT API
import 'api/api.dart';

// IMPORT HALAMAN
import 'pages/onboarding.dart';
import 'auth/login.dart';
import 'auth/register.dart';
import 'pages/mainlayout.dart';
import 'auth/otp.dart';
import 'pages/event_detail.dart';
import 'pages/komunitas_detail.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.white,
      statusBarIconBrightness: Brightness.dark,
    ),
  );

  final prefs = await SharedPreferences.getInstance();

  final bool onboardingDone = prefs.getBool('onboarding_done') ?? false;
  final String? token = prefs.getString('token');
  bool isTokenValid = false;

  // 🔍 Validasi token langsung hit /users/me
  if (token != null && token.isNotEmpty) {
    try {
      final check = await apiGet(ApiEndpoint.me, token: token);

      if (check["success"] == true && check["data"] != null) {
        isTokenValid = true;
      } else {
        await prefs.remove("token");
      }
    } catch (_) {
      await prefs.remove("token");
    }
  }

  runApp(MyApp(onboardingDone: onboardingDone, isTokenValid: isTokenValid));
}

class MyApp extends StatelessWidget {
  final bool onboardingDone;
  final bool isTokenValid;

  const MyApp({
    super.key,
    required this.onboardingDone,
    required this.isTokenValid,
  });

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Event Platform',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.deepPurple),
      ),
      initialRoute: _initialRoute(),
      routes: {
        '/onboarding': (context) => const ConcentricAnimationOnboarding(),
        '/main': (context) => const MainPage(),
        '/login': (context) => const SignInScreen(),
        '/register': (context) => const RegisterScreen(),
        '/otp': (context) => const OtpScreen(),
        '/komunitas-detail': (context) => const KomunitasDetailPage(id: ''),
      },
      onGenerateRoute: (settings) {
        if (settings.name == '/event-detail') {
          final args = settings.arguments as Map<dynamic, dynamic>?;

          return MaterialPageRoute(
            builder: (context) => EventDetailPage(
              event: Map<String, dynamic>.from(args?['event'] ?? {}),
              isRegistered: args?['isRegistered'] as bool? ?? false,
            ),
          );
        }

        return null;
      },
    );
  }

  String _initialRoute() {
    if (!onboardingDone) return '/onboarding';
    if (isTokenValid) return '/main';
    return '/login';
  }
}
