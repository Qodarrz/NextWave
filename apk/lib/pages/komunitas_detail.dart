import 'package:flutter/material.dart';

class KomunitasDetailPage extends StatelessWidget {
  final String id; // or int if your id is numeric

  const KomunitasDetailPage({super.key, required this.id});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: Column(
        children: [
          Text('Article ID: $id'), 
          // Search Bar
          Padding(
            padding: const EdgeInsets.all(16),
            child: TextField(
              decoration: InputDecoration(
                hintText: 'Cari artikel...',
                prefixIcon: Icon(Icons.search),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(25),
                ),
                contentPadding: EdgeInsets.symmetric(vertical: 12),
              ),
            ),
          ),
          
          // Categories
          SizedBox(
            height: 50,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: EdgeInsets.symmetric(horizontal: 16),
              children: [
                FilterChip(
                  label: Text('Semua'),
                  selected: true,
                  onSelected: (_) {},
                ),
                SizedBox(width: 8),
                FilterChip(
                  label: Text('Teknologi'),
                  onSelected: (_) {},
                ),
                SizedBox(width: 8),
                FilterChip(
                  label: Text('Pendidikan'),
                  onSelected: (_) {},
                ),
                SizedBox(width: 8),
                FilterChip(
                  label: Text('Bisnis'),
                  onSelected: (_) {},
                ),
                SizedBox(width: 8),
                FilterChip(
                  label: Text('Kesehatan'),
                  onSelected: (_) {},
                ),
              ],
            ),
          ),
          
          Expanded(
            child: ListView.builder(
              padding: EdgeInsets.all(16),
              itemCount: 10,
              itemBuilder: (context, index) {
                return _buildArticleItem(index);
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildArticleItem(int index) {
    List<Map<String, dynamic>> articles = [
      {
        'title': 'Mengenal Flutter untuk Pemula',
        'summary': 'Flutter adalah framework open-source yang dikembangkan oleh Google untuk membuat aplikasi mobile, web, dan desktop dari satu codebase.',
        'category': 'Teknologi',
        'readTime': '5 min read',
        'date': '20 Sept 2024'
      },
      {
        'title': 'Tips Produktif Belajar Programming',
        'summary': 'Belajar programming membutuhkan konsistensi dan strategi yang tepat. Berikut tips untuk meningkatkan produktivitas belajar coding.',
        'category': 'Pendidikan',
        'readTime': '8 min read',
        'date': '18 Sept 2024'
      },
      {
        'title': 'Strategi Digital Marketing 2024',
        'summary': 'Tren digital marketing terus berkembang. Pelajari strategi terbaru untuk meningkatkan bisnis Anda di tahun 2024.',
        'category': 'Bisnis',
        'readTime': '6 min read',
        'date': '15 Sept 2024'
      },
    ];

    final article = articles[index % articles.length];

    return Card(
      margin: EdgeInsets.only(bottom: 16),
      child: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  width: 60,
                  height: 60,
                  decoration: BoxDecoration(
                    color: Colors.grey.shade200,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Icon(Icons.article, color: Colors.grey.shade600),
                ),
                SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        article['title'],
                        style: TextStyle(
                          fontWeight: FontWeight.bold,
                          fontSize: 16,
                        ),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                      SizedBox(height: 4),
                      Text(
                        article['summary'],
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.grey.shade600,
                        ),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),
              ],
            ),
            SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Chip(
                  label: Text(article['category']),
                  backgroundColor: Colors.green.shade50,
                ),
                Row(
                  children: [
                    Icon(Icons.schedule, size: 14, color: Colors.grey),
                    SizedBox(width: 4),
                    Text(
                      article['readTime'],
                      style: TextStyle(fontSize: 12, color: Colors.grey),
                    ),
                    SizedBox(width: 12),
                    Icon(Icons.calendar_today, size: 14, color: Colors.grey),
                    SizedBox(width: 4),
                    Text(
                      article['date'],
                      style: TextStyle(fontSize: 12, color: Colors.grey),
                    ),
                  ],
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}