import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';
import 'event_detail_info_card.dart';
import 'event_contact_section.dart';

class EventDetailContent extends StatelessWidget {
  final Map<String, dynamic> event;

  const EventDetailContent({super.key, required this.event});

  @override
  Widget build(BuildContext context) {
    final category = event['kategori'] ?? {};
    final creator = event['creator'] ?? {};

    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Category Badge
          _buildCategoryBadge(category),
          const SizedBox(height: 20),

          // Event Title
          _buildEventTitle(event),
          const SizedBox(height: 12),

          // Creator Info
          _buildCreatorInfo(creator),
          const SizedBox(height: 28),

          // Event Details Section
          _buildEventDetails(event),
          const SizedBox(height: 32),

          // Description Section
          _buildDescriptionSection(event),
          const SizedBox(height: 32),

          // Requirements Section
          if (event['persyaratan'] != null && event['persyaratan'].isNotEmpty)
            _buildRequirementsSection(event),

          // Contact Info
          EventContactSection(creator: creator),
        ],
      ),
    );
  }

  Widget _buildCategoryBadge(dynamic category) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      decoration: BoxDecoration(
        color: AppTheme.primary.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppTheme.primary.withOpacity(0.3)),
      ),
      child: Text(
        category['nama_kategori']?.toUpperCase() ?? 'EVENT',
        style: AppTheme.textTheme.titleSmall?.copyWith(
          color: AppTheme.primary,
          fontSize: 12,
          letterSpacing: 0.8,
        ),
      ),
    );
  }

  Widget _buildEventTitle(dynamic event) {
    return Text(
      event['judul_kegiatan'] ?? 'Event Title',
      style: AppTheme.textTheme.displayLarge?.copyWith(
        fontSize: 26,
        height: 1.3,
        color: AppTheme.textThirdy,
      ),
    );
  }

  Widget _buildCreatorInfo(dynamic creator) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: AppTheme.primary.withOpacity(0.05),
        borderRadius: BorderRadius.circular(10),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 32,
            height: 32,
            decoration: BoxDecoration(
              color: AppTheme.primary,
              shape: BoxShape.circle,
            ),
            child: Icon(
              Icons.person_rounded,
              size: 16,
              color: Colors.white,
            ),
          ),
          const SizedBox(width: 10),
          Text(
            'Oleh ${creator['nama_lengkap'] ?? 'Anonymous'}',
            style: AppTheme.textTheme.bodyLarge?.copyWith(
              color: AppTheme.textThirdy,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEventDetails(dynamic event) {
    return Column(
      children: [
        EventDetailInfoCard(
          icon: Icons.calendar_today_rounded,
          title: 'Tanggal & Waktu',
          content: _formatDateTime(event['waktu_mulai']),
        ),
        const SizedBox(height: 16),
        EventDetailInfoCard(
          icon: Icons.location_on_rounded,
          title: 'Lokasi',
          content: event['nama_lokasi'] ?? 'Online',
        ),
        const SizedBox(height: 16),
        EventDetailInfoCard(
          icon: Icons.people_rounded,
          title: 'Kuota Peserta',
          content: '${event['kuota_peserta']} peserta',
        ),
        const SizedBox(height: 16),
        EventDetailInfoCard(
          icon: Icons.verified_rounded,
          title: 'Sertifikat',
          content: event['has_certificate'] == true 
              ? 'Bersertifikat' 
              : 'Tanpa Sertifikat',
          iconColor: event['has_certificate'] == true 
              ? Colors.green 
              : Colors.grey,
        ),
      ],
    );
  }

  Widget _buildDescriptionSection(dynamic event) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _buildSectionTitle('Deskripsi Event'),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: AppTheme.primary.withOpacity(0.03),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppTheme.primary.withOpacity(0.1)),
          ),
          child: Text(
            event['deskripsi_kegiatan'] ?? 'Tidak ada deskripsi tersedia.',
            style: AppTheme.textTheme.bodyMedium?.copyWith(
              color: AppTheme.textThirdy,
              height: 1.6,
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildRequirementsSection(dynamic event) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _buildSectionTitle('Persyaratan'),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: AppTheme.primary.withOpacity(0.03),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppTheme.primary.withOpacity(0.1)),
          ),
          child: Text(
            event['persyaratan'],
            style: AppTheme.textTheme.bodyMedium?.copyWith(
              color: AppTheme.textThirdy,
              height: 1.6,
            ),
          ),
        ),
        const SizedBox(height: 32),
      ],
    );
  }

  Widget _buildSectionTitle(String title) {
    return Text(
      title,
      style: AppTheme.textTheme.displayMedium?.copyWith(
        fontSize: 18,
        color: AppTheme.textThirdy,
      ),
    );
  }

  String _formatDateTime(String? dateString) {
    if (dateString == null) return 'Tanggal tidak tersedia';
    try {
      final date = DateTime.parse(dateString).toLocal();
      final days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      final months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      
      return '${days[date.weekday]}, ${date.day} ${months[date.month - 1]} ${date.year} • ${date.hour.toString().padLeft(2, '0')}:${date.minute.toString().padLeft(2, '0')} WIB';
    } catch (e) {
      return 'Tanggal tidak valid';
    }
  }
}