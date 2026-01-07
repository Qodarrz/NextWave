// src/controllers/exportController.js
import { Parser } from 'json2csv';
import db from '../models/index.js';

class ExportController {
  
  // Format tanggal untuk tampilan yang lebih baik
  formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleString('id-ID', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  // Format teks panjang dengan pemotongan yang lebih baik
  truncateText = (text, maxLength = 100) => {
    if (!text) return '-';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  // Clean dan format data untuk CSV
  cleanData = (data) => {
    return data.map(item => {
      const cleaned = {};
      Object.keys(item).forEach(key => {
        let value = item[key];
        
        // Handle null/undefined
        if (value === null || value === undefined) {
          value = '-';
        }
        // Handle dates
        else if (value instanceof Date || (typeof value === 'string' && Date.parse(value))) {
          value = this.formatDate(value);
        }
        // Handle boolean
        else if (typeof value === 'boolean') {
          value = value ? 'Ya' : 'Tidak';
        }
        // Handle numbers
        else if (typeof value === 'number') {
          value = value.toString();
        }
        
        cleaned[key] = value;
      });
      return cleaned;
    });
  }

  // Export Users - dengan format yang lebih rapi
  exportUsers = async (req, res) => {
    try {
      console.log('Exporting users data...');
      
      const users = await db.User.findAll({
        attributes: [
          'id', 'nama_lengkap', 'email', 'no_handphone', 'role', 
          'alamat', 'pendidikan_terakhir', 'status_akun', 
          'last_activity', 'created_at'
        ],
        raw: true
      });

      if (users.length === 0) {
        return res.status(404).json({ error: 'No users data found' });
      }

      const fields = [
        { label: 'No', value: 'no' },
        { label: 'ID User', value: 'id' },
        { label: 'Nama Lengkap', value: 'nama_lengkap' },
        { label: 'Email', value: 'email' },
        { label: 'No Handphone', value: 'no_handphone' },
        { label: 'Role', value: 'role' },
        { label: 'Alamat', value: 'alamat' },
        { label: 'Pendidikan Terakhir', value: 'pendidikan_terakhir' },
        { label: 'Status Akun', value: 'status_akun' },
        { label: 'Last Activity', value: 'last_activity' },
        { label: 'Tanggal Daftar', value: 'created_at' }
      ];

      // Format data dengan nomor urut
      const formattedData = users.map((user, index) => ({
        no: index + 1,
        ...user,
        alamat: this.truncateText(user.alamat, 50),
        last_activity: this.formatDate(user.last_activity),
        created_at: this.formatDate(user.created_at)
      }));

      const cleanedData = this.cleanData(formattedData);
      
      const json2csvParser = new Parser({ 
        fields, 
        withBOM: true,
        excelStrings: true,
        delimiter: ';'
      });
      
      const csv = json2csvParser.parse(cleanedData);

      const timestamp = new Date().toISOString().split('T')[0];
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="users_export_${timestamp}.csv"`);
      
      console.log(`✅ Successfully exported ${users.length} users with formatted data`);
      return res.send('\uFEFF' + csv);

    } catch (error) {
      console.error('❌ Export users error:', error);
      return res.status(500).json({ 
        error: 'Export users failed', 
        message: error.message 
      });
    }
  }

  // Export Kegiatan - dengan format yang lebih rapi
  exportKegiatan = async (req, res) => {
    try {
      console.log('Exporting kegiatan data...');
      
      const kegiatan = await db.Kegiatan.findAll({
        include: [
          {
            model: db.KategoriKegiatan,
            as: 'kategori',
            attributes: ['nama_kategori']
          },
          {
            model: db.User,
            as: 'creator',
            attributes: ['nama_lengkap']
          }
        ]
      });

      if (kegiatan.length === 0) {
        return res.status(404).json({ error: 'No kegiatan data found' });
      }

      const fields = [
        { label: 'No', value: 'no' },
        { label: 'ID Kegiatan', value: 'id' },
        { label: 'Judul Kegiatan', value: 'judul_kegiatan' },
        { label: 'Kategori', value: 'kategori' },
        { label: 'Deskripsi', value: 'deskripsi' },
        { label: 'Lokasi', value: 'lokasi' },
        { label: 'Waktu Mulai', value: 'waktu_mulai' },
        { label: 'Waktu Berakhir', value: 'waktu_berakhir' },
        { label: 'Batas Pendaftaran', value: 'batas_pendaftaran' },
        { label: 'Kuota Peserta', value: 'kuota_peserta' },
        { label: 'Status', value: 'status' },
        { label: 'Dibuat Oleh', value: 'created_by' },
        { label: 'Ada Sertifikat', value: 'has_certificate' },
        { label: 'Tanggal Dibuat', value: 'created_at' }
      ];

      const formattedData = kegiatan.map((item, index) => {
        const plain = item.get({ plain: true });
        return {
          no: index + 1,
          id: plain.id,
          judul_kegiatan: plain.judul_kegiatan,
          kategori: plain.kategori?.nama_kategori || '-',
          deskripsi: this.truncateText(plain.deskripsi_kegiatan, 80),
          lokasi: plain.nama_lokasi,
          waktu_mulai: this.formatDate(plain.waktu_mulai),
          waktu_berakhir: this.formatDate(plain.waktu_berakhir),
          batas_pendaftaran: this.formatDate(plain.batas_pendaftaran),
          kuota_peserta: plain.kuota_peserta,
          status: plain.status,
          created_by: plain.creator?.nama_lengkap || '-',
          has_certificate: plain.has_certificate ? 'Ya' : 'Tidak',
          created_at: this.formatDate(plain.created_at)
        };
      });

      const cleanedData = this.cleanData(formattedData);
      
      const json2csvParser = new Parser({ 
        fields, 
        withBOM: true,
        excelStrings: true,
        delimiter: ';'
      });
      
      const csv = json2csvParser.parse(cleanedData);

      const timestamp = new Date().toISOString().split('T')[0];
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="kegiatan_export_${timestamp}.csv"`);
      
      console.log(`✅ Successfully exported ${kegiatan.length} kegiatan with formatted data`);
      return res.send('\uFEFF' + csv);

    } catch (error) {
      console.error('❌ Export kegiatan error:', error);
      return res.status(500).json({ 
        error: 'Export kegiatan failed', 
        message: error.message 
      });
    }
  }

  // Export Pendaftaran - dengan format yang lebih rapi
  exportPendaftaran = async (req, res) => {
    try {
      console.log('Exporting pendaftaran data...');
      
      const pendaftaran = await db.PendaftaranKegiatan.findAll({
        include: [
          {
            model: db.User,
            as: 'user',
            attributes: ['nama_lengkap', 'email', 'no_handphone']
          },
          {
            model: db.Kegiatan,
            as: 'kegiatan',
            attributes: ['judul_kegiatan', 'waktu_mulai']
          },
          {
            model: db.DaftarHadir,
            as: 'kehadiran',
            attributes: ['waktu_absen']
          }
        ]
      });

      if (pendaftaran.length === 0) {
        return res.status(404).json({ error: 'No pendaftaran data found' });
      }

      const fields = [
        { label: 'No', value: 'no' },
        { label: 'ID Pendaftaran', value: 'id' },
        { label: 'Nama Peserta', value: 'nama_peserta' },
        { label: 'Email', value: 'email' },
        { label: 'No Handphone', value: 'no_handphone' },
        { label: 'Kegiatan', value: 'kegiatan' },
        { label: 'Waktu Kegiatan', value: 'waktu_kegiatan' },
        { label: 'Status Pendaftaran', value: 'status_pendaftaran' },
        { label: 'Waktu Absen', value: 'waktu_absen' },
        { label: 'Status Kehadiran', value: 'hadir' },
        { label: 'Tanggal Daftar', value: 'tanggal_daftar' }
      ];

      const formattedData = pendaftaran.map((item, index) => {
        const plain = item.get({ plain: true });
        return {
          no: index + 1,
          id: plain.id,
          nama_peserta: plain.user?.nama_lengkap || '-',
          email: plain.user?.email || '-',
          no_handphone: plain.user?.no_handphone || '-',
          kegiatan: plain.kegiatan?.judul_kegiatan || '-',
          waktu_kegiatan: this.formatDate(plain.kegiatan?.waktu_mulai),
          status_pendaftaran: plain.status_pendaftaran,
          waktu_absen: this.formatDate(plain.kehadiran?.waktu_absen),
          hadir: plain.kehadiran ? 'Hadir' : 'Tidak Hadir',
          tanggal_daftar: this.formatDate(plain.created_at)
        };
      });

      const cleanedData = this.cleanData(formattedData);
      
      const json2csvParser = new Parser({ 
        fields, 
        withBOM: true,
        excelStrings: true,
        delimiter: ';'
      });
      
      const csv = json2csvParser.parse(cleanedData);

      const timestamp = new Date().toISOString().split('T')[0];
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="pendaftaran_export_${timestamp}.csv"`);
      
      console.log(`✅ Successfully exported ${pendaftaran.length} pendaftaran with formatted data`);
      return res.send('\uFEFF' + csv);

    } catch (error) {
      console.error('❌ Export pendaftaran error:', error);
      return res.status(500).json({ 
        error: 'Export pendaftaran failed', 
        message: error.message 
      });
    }
  }

  // Export Event Participants - dengan format yang lebih rapi
  exportEventParticipants = async (req, res) => {
    try {
      const { eventId } = req.params;
      
      if (!eventId) {
        return res.status(400).json({ error: 'Event ID is required' });
      }

      console.log(`Exporting participants for event ID: ${eventId}`);
      
      // Get event info untuk nama file
      const event = await db.Kegiatan.findByPk(eventId, {
        attributes: ['judul_kegiatan']
      });

      const participants = await db.PendaftaranKegiatan.findAll({
        where: { kegiatan_id: eventId },
        include: [
          {
            model: db.User,
            as: 'user',
            attributes: ['nama_lengkap', 'email', 'no_handphone', 'alamat', 'pendidikan_terakhir']
          },
          {
            model: db.DaftarHadir,
            as: 'kehadiran',
            attributes: ['waktu_absen', 'ip_address']
          },
          {
            model: db.UserProgressEvent,
            as: 'progress',
            attributes: ['is_completed', 'certificate_url', 'certificate_id']
          }
        ]
      });

      if (participants.length === 0) {
        return res.status(404).json({ error: 'No participants found for this event' });
      }

      const fields = [
        { label: 'No', value: 'no' },
        { label: 'Nama Lengkap', value: 'nama_lengkap' },
        { label: 'Email', value: 'email' },
        { label: 'No Handphone', value: 'no_handphone' },
        { label: 'Alamat', value: 'alamat' },
        { label: 'Pendidikan Terakhir', value: 'pendidikan_terakhir' },
        { label: 'Status Pendaftaran', value: 'status_pendaftaran' },
        { label: 'Waktu Absen', value: 'waktu_absen' },
        { label: 'Status Kehadiran', value: 'status_kehadiran' },
        { label: 'Sertifikat', value: 'sertifikat' },
        { label: 'Nomor Sertifikat', value: 'nomor_sertifikat' },
        { label: 'Tanggal Daftar', value: 'tanggal_daftar' }
      ];

      const formattedData = participants.map((item, index) => {
        const plain = item.get({ plain: true });
        return {
          no: index + 1,
          nama_lengkap: plain.user?.nama_lengkap || '-',
          email: plain.user?.email || '-',
          no_handphone: plain.user?.no_handphone || '-',
          alamat: this.truncateText(plain.user?.alamat, 50),
          pendidikan_terakhir: plain.user?.pendidikan_terakhir || '-',
          status_pendaftaran: plain.status_pendaftaran,
          waktu_absen: this.formatDate(plain.kehadiran?.waktu_absen),
          status_kehadiran: plain.kehadiran ? 'Hadir' : 'Tidak Hadir',
          sertifikat: plain.progress?.is_completed ? 'Ya' : 'Tidak',
          nomor_sertifikat: plain.progress?.certificate_id || '-',
          tanggal_daftar: this.formatDate(plain.created_at)
        };
      });

      const cleanedData = this.cleanData(formattedData);
      
      const json2csvParser = new Parser({ 
        fields, 
        withBOM: true,
        excelStrings: true,
        delimiter: ';'
      });
      
      const csv = json2csvParser.parse(cleanedData);

      const timestamp = new Date().toISOString().split('T')[0];
      const eventName = event?.judul_kegiatan ? event.judul_kegiatan.replace(/[^a-zA-Z0-9]/g, '_') : eventId;
      
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="peserta_${eventName}_${timestamp}.csv"`);
      
      console.log(`✅ Successfully exported ${participants.length} participants for event ${eventId} with formatted data`);
      return res.send('\uFEFF' + csv);

    } catch (error) {
      console.error('❌ Export event participants error:', error);
      return res.status(500).json({ 
        error: 'Export event participants failed', 
        message: error.message 
      });
    }
  }

  // Export Community Posts - dengan format yang lebih rapi
  exportCommunityPosts = async (req, res) => {
    try {
      console.log('Exporting community posts data...');
      
      const posts = await db.CommunityPost.findAll({
        include: [
          {
            model: db.User,
            as: 'user',
            attributes: ['nama_lengkap', 'email']
          }
        ]
      });

      if (posts.length === 0) {
        return res.status(404).json({ error: 'No community posts found' });
      }

      const fields = [
        { label: 'No', value: 'no' },
        { label: 'ID Post', value: 'id' },
        { label: 'Judul', value: 'title' },
        { label: 'Konten', value: 'content' },
        { label: 'Tipe Post', value: 'post_type' },
        { label: 'Penulis', value: 'author' },
        { label: 'Email Penulis', value: 'email_author' },
        { label: 'Jumlah View', value: 'view_count' },
        { label: 'Jumlah Like', value: 'like_count' },
        { label: 'Jumlah Komentar', value: 'comment_count' },
        { label: 'Status', value: 'status' },
        { label: 'Tanggal Dibuat', value: 'created_at' }
      ];

      const formattedData = posts.map((item, index) => {
        const plain = item.get({ plain: true });
        return {
          no: index + 1,
          id: plain.id,
          title: plain.title,
          content: this.truncateText(plain.content, 80),
          post_type: plain.post_type,
          author: plain.user?.nama_lengkap || '-',
          email_author: plain.user?.email || '-',
          view_count: plain.view_count,
          like_count: plain.like_count,
          comment_count: plain.comment_count,
          status: plain.status,
          created_at: this.formatDate(plain.created_at)
        };
      });

      const cleanedData = this.cleanData(formattedData);
      
      const json2csvParser = new Parser({ 
        fields, 
        withBOM: true,
        excelStrings: true,
        delimiter: ';'
      });
      
      const csv = json2csvParser.parse(cleanedData);

      const timestamp = new Date().toISOString().split('T')[0];
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="community_posts_export_${timestamp}.csv"`);
      
      console.log(`✅ Successfully exported ${posts.length} community posts with formatted data`);
      return res.send('\uFEFF' + csv);

    } catch (error) {
      console.error('❌ Export community posts error:', error);
      return res.status(500).json({ 
        error: 'Export community posts failed', 
        message: error.message 
      });
    }
  }

  // Export Statistics - dengan format yang lebih rapi
  exportStatistics = async (req, res) => {
    try {
      console.log('Exporting statistics data...');
      
      const stats = {
        total_users: await db.User.count(),
        total_kegiatan: await db.Kegiatan.count(),
        total_pendaftaran: await db.PendaftaranKegiatan.count(),
        total_kehadiran: await db.DaftarHadir.count(),
        total_sertifikat: await db.UserProgressEvent.count({ where: { is_completed: true } }),
        total_community_posts: await db.CommunityPost.count(),
        total_kategori: await db.KategoriKegiatan.count(),
        export_date: new Date().toISOString()
      };

      const fields = [
        { label: 'Total Users', value: 'total_users' },
        { label: 'Total Kegiatan', value: 'total_kegiatan' },
        { label: 'Total Pendaftaran', value: 'total_pendaftaran' },
        { label: 'Total Kehadiran', value: 'total_kehadiran' },
        { label: 'Total Sertifikat', value: 'total_sertifikat' },
        { label: 'Total Community Posts', value: 'total_community_posts' },
        { label: 'Total Kategori', value: 'total_kategori' },
        { label: 'Tanggal Export', value: 'export_date' }
      ];

      const formattedStats = {
        ...stats,
        export_date: this.formatDate(stats.export_date)
      };

      const json2csvParser = new Parser({ 
        fields, 
        withBOM: true,
        excelStrings: true,
        delimiter: ';'
      });
      
      const csv = json2csvParser.parse([formattedStats]);

      const timestamp = new Date().toISOString().split('T')[0];
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="statistics_${timestamp}.csv"`);
      
      console.log('✅ Successfully exported statistics with formatted data');
      return res.send('\uFEFF' + csv);

    } catch (error) {
      console.error('❌ Export statistics error:', error);
      return res.status(500).json({ 
        error: 'Export statistics failed', 
        message: error.message 
      });
    }
  }
}

export default new ExportController();