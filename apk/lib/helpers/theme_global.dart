import 'package:flutter/material.dart';

class AppTheme {
  // Warna global
  static const Color primary = Color(0xFF4B3483); // primary baru
  static const Color secondary = Color.fromARGB(
    255,
    85,
    85,
    85,
  ); // kontras hangat
  static const Color background = Color(0xFFFFFFFF);
  static const Color textPrimary = Color(0xFF4B3483);
  // static const Color textPrimary = Color(0xFFF8F5FF);
  static const Color textSecondary = Color(0xFFFFFFFF);
  static const Color textThirdy = Color.fromARGB(255, 0, 0, 0);

  // TextTheme global
  static final TextTheme textTheme = TextTheme(
    displayLarge: TextStyle(
      fontFamily: 'SFProDisplay',
      fontWeight: FontWeight.bold,
      fontSize: 32,
      color: textPrimary,
    ),
    displayMedium: TextStyle(
      fontFamily: 'SFProDisplay',
      fontWeight: FontWeight.w600,
      fontSize: 14,
      color: textPrimary,
    ),
    displaySmall: TextStyle(
      fontFamily: 'SFProDisplay',
      fontWeight: FontWeight.w500,
      fontSize: 14,
      color: textPrimary,
    ),
    bodyLarge: TextStyle(
      fontFamily: 'SFProDisplay',
      fontWeight: FontWeight.w500,
      fontSize: 12,
      color: textPrimary,
    ),
    bodyMedium: TextStyle(
      fontFamily: 'SFProDisplay',
      fontWeight: FontWeight.w400,
      fontSize: 14,
      color: textThirdy, // hitam
    ),

    titleMedium: TextStyle(
      fontFamily: 'SFProDisplay',
      fontWeight: FontWeight.w300,
      fontSize: 14,
      fontStyle: FontStyle.italic,
      color: textSecondary,
    ),
    titleSmall: TextStyle(
      fontFamily: 'SFProDisplay',
      fontWeight: FontWeight.bold,
      fontSize: 12,
      color: textPrimary,
    ),
    labelLarge: TextStyle(
      fontFamily: 'SFProDisplay',
      fontWeight: FontWeight.w600,
      fontSize: 16,
      color: Colors.white,
    ),
    bodySmall: TextStyle(
      fontFamily: 'SFProDisplay',
      fontWeight: FontWeight.w400,
      fontSize: 12,
      color: textSecondary,
    ),
    labelSmall: TextStyle(
      fontFamily: 'SFProDisplay',
      fontWeight: FontWeight.w400,
      fontSize: 10,
      color: textSecondary,
    ),
  );

  // ThemeData global
  static final ThemeData lightTheme = ThemeData(
    primaryColor: primary,
    scaffoldBackgroundColor: background,
    textTheme: textTheme,
    fontFamily: 'SFProDisplay',
    useMaterial3: true,
    colorScheme: ColorScheme.light(
      primary: primary,
      secondary: secondary,
      background: background,
      onPrimary: Colors.white,
      onSecondary: Colors.white,
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: primary,
        foregroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    ),
  );
}
