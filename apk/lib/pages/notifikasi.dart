import 'package:flutter/material.dart';

class NotifikasiPage extends StatelessWidget {
  const NotifikasiPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: Column(
        children: [
          // Header dengan tab
          Container(
            decoration: BoxDecoration(
              border: Border(bottom: BorderSide(color: Colors.grey.shade300)),
            ),
            child: Row(
              children: [
                Expanded(
                  child: TextButton(
                    onPressed: () {},
                    child: Text(
                      'Semua',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        color: Colors.blue,
                      ),
                    ),
                  ),
                ),
                Expanded(
                  child: TextButton(
                    onPressed: () {},
                    child: Text(
                      'Belum Dibaca',
                      style: TextStyle(
                        color: Colors.grey.shade600,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          
          Expanded(
            child: ListView.builder(
              padding: EdgeInsets.all(16),
              itemCount: 10,
              itemBuilder: (context, index) {
                return _buildNotificationItem(index);
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildNotificationItem(int index) {
    List<Map<String, dynamic>> notifications = [
      {
        'title': 'Event Baru Tersedia',
        'message': 'Tech Conference 2024 akan diselenggarakan pada 25 September',
        'time': '2 jam yang lalu',
        'type': 'event',
        'read': false
      },
      {
        'title': 'Artikel Baru',
        'message': 'Baca artikel terbaru tentang Flutter untuk pemula',
        'time': '5 jam yang lalu',
        'type': 'article',
        'read': true
      },
      {
        'title': 'Reminder Event',
        'message': 'Workshop Flutter dimulai besok pukul 14:00 WIB',
        'time': '1 hari yang lalu',
        'type': 'reminder',
        'read': true
      },
    ];

    final notification = notifications[index % notifications.length];

    return Card(
      margin: EdgeInsets.only(bottom: 12),
      color: notification['read'] ? Colors.white : Colors.blue.shade50,
      child: ListTile(
        leading: Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(
            color: _getNotificationColor(notification['type']),
            shape: BoxShape.circle,
          ),
          child: Icon(
            _getNotificationIcon(notification['type']),
            color: Colors.white,
            size: 20,
          ),
        ),
        title: Text(
          notification['title'],
          style: TextStyle(
            fontWeight: notification['read'] ? FontWeight.normal : FontWeight.bold,
          ),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(notification['message']),
            SizedBox(height: 4),
            Text(
              notification['time'],
              style: TextStyle(fontSize: 12, color: Colors.grey),
            ),
          ],
        ),
        trailing: notification['read'] 
            ? null 
            : Container(
                width: 8,
                height: 8,
                decoration: BoxDecoration(
                  color: Colors.blue,
                  shape: BoxShape.circle,
                ),
              ),
      ),
    );
  }

  Color _getNotificationColor(String type) {
    switch (type) {
      case 'event':
        return Colors.orange;
      case 'article':
        return Colors.green;
      case 'reminder':
        return Colors.blue;
      default:
        return Colors.grey;
    }
  }

  IconData _getNotificationIcon(String type) {
    switch (type) {
      case 'event':
        return Icons.event;
      case 'article':
        return Icons.article;
      case 'reminder':
        return Icons.notifications;
      default:
        return Icons.info;
    }
  }
}