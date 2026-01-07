import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';
import 'package:NeoWest/components/EventDetail/event_detail_header.dart';
import 'package:NeoWest/components/EventDetail/event_detail_content.dart';
import 'package:NeoWest/components/EventDetail/event_bottom_bar.dart';

class EventDetailPage extends StatefulWidget {
  final Map<String, dynamic> event;
  
  const EventDetailPage({super.key, required this.event, required bool isRegistered});

  @override
  State<EventDetailPage> createState() => _EventDetailPageState();
}

class _EventDetailPageState extends State<EventDetailPage> {
  bool _isLoading = false;
  bool _isRegistered = false;

  @override
  void initState() {
    super.initState();
    _checkRegistrationStatus();
  }

  void _checkRegistrationStatus() {
    setState(() {
      _isRegistered = false;
    });
  }

  void _handleRegister() async {
    setState(() {
      _isLoading = true;
    });

    try {
      await Future.delayed(const Duration(seconds: 2));
      
      setState(() {
        _isRegistered = true;
        _isLoading = false;
      });
      _showSuccessDialog();
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
      _showErrorDialog();
    }
  }

  void _showSuccessDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: Icon(
          Icons.check_circle_rounded,
          color: Colors.green.shade600,
          size: 48,
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              'Pendaftaran Berhasil!',
              style: AppTheme.textTheme.displayMedium?.copyWith(
                fontSize: 18,
                color: AppTheme.textThirdy,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 8),
            Text(
              'Kamu telah terdaftar dalam event ini. Detail event telah dikirim ke email kamu.',
              style: AppTheme.textTheme.bodyMedium?.copyWith(
                color: Colors.grey.shade600,
                fontSize: 14,
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text(
              'Tutup',
              style: TextStyle(color: AppTheme.primary),
            ),
          ),
        ],
      ),
    );
  }

  void _showErrorDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: Icon(
          Icons.error_outline_rounded,
          color: Colors.red.shade600,
          size: 48,
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              'Gagal Mendaftar',
              style: AppTheme.textTheme.displayMedium?.copyWith(
                fontSize: 18,
                color: AppTheme.textThirdy,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 8),
            Text(
              'Terjadi kesalahan saat mendaftar. Silakan coba lagi.',
              style: AppTheme.textTheme.bodyMedium?.copyWith(
                color: Colors.grey.shade600,
                fontSize: 14,
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text(
              'Coba Lagi',
              style: TextStyle(color: AppTheme.primary),
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final event = widget.event;

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        backgroundColor: AppTheme.background,
        surfaceTintColor: AppTheme.background,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back_rounded, color: AppTheme.primary),
          onPressed: () => Navigator.pop(context),
        ),
        centerTitle: true,
      ),
      body: Column(
        children: [
          Expanded(
            child: CustomScrollView(
              slivers: [
                SliverToBoxAdapter(
                  child: EventDetailHeader(event: event),
                ),
                SliverToBoxAdapter(
                  child: EventDetailContent(event: event),
                ),
              ],
            ),
          ),
          EventBottomBar(
            event: event,
            isLoading: _isLoading,
            isRegistered: _isRegistered,
            onRegister: _handleRegister,
          ),
        ],
      ),
    );
  }
}