import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';
import 'package:NeoWest/components/Event/event_api_service.dart';
import 'package:NeoWest/components/layout/app_bar.dart';
import 'package:NeoWest/api/user_service.dart';
import 'package:NeoWest/components/Event/event_card_detailed.dart';
import 'package:NeoWest/components/Event/category_filter.dart';
import 'package:NeoWest/components/Event/event_states.dart';
import 'package:NeoWest/components/Event/event_registration_service.dart';

class EventPage extends StatefulWidget {
  const EventPage({super.key});

  @override
  State<EventPage> createState() => _EventPageState();
}

class _EventPageState extends State<EventPage> {
  final EventApiService _apiService = EventApiService();
  List<dynamic> _events = [];
  List<dynamic> _categories = [];
  bool _isLoading = true;
  bool _hasError = false;
  int _selectedCategoryId = 0;
  String? userName;
  final TextEditingController _searchController = TextEditingController();

  bool isUserLoading = true;
  String? userError;

  // Tambahkan state untuk registered events
  Set<int> _registeredEventIds = {};
  bool _isCheckingRegistration = false;

  Future<void> _fetchUser() async {
    try {
      final data = await UserService.getMe();

      String? extractedName;

      if (data != null && data is Map<String, dynamic>) {
        if (data['nama_lengkap'] != null) {
          extractedName = data['nama_lengkap'];
        } else if (data['user']?['nama_lengkap'] != null) {
          extractedName = data['user']['nama_lengkap'];
        } else if (data['data']?['nama_lengkap'] != null) {
          extractedName = data['data']['nama_lengkap'];
        } else if (data['name'] != null) {
          extractedName = data['name'];
        } else if (data['full_name'] != null) {
          extractedName = data['full_name'];
        } else if (data['username'] != null) {
          extractedName = data['username'];
        }
      }

      setState(() {
        userName = extractedName ?? "User";
        isUserLoading = false;
        userError = null;
      });
    } catch (e) {
      setState(() {
        userName = "User";
        isUserLoading = false;
        userError = "Gagal memuat data pengguna";
      });
    }
  }

  @override
  void initState() {
    super.initState();
    _fetchEventsAndCategories();
    _fetchUser();
    _fetchUserRegistrations();
  }

  Future<void> _fetchUserRegistrations() async {
    try {
      setState(() {
        _isCheckingRegistration = true;
      });

      final registeredIds =
          await EventRegistrationService.getRegisteredEventIds();

      setState(() {
        _registeredEventIds = registeredIds;
        _isCheckingRegistration = false;
      });
    } catch (e) {
      setState(() {
        _isCheckingRegistration = false;
      });
      // Silent fail, user masih bisa melihat events
    }
  }

  String _getGreeting() {
    final hour = DateTime.now().hour;
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  }

  Future<void> _fetchEventsAndCategories() async {
    try {
      final results = await _apiService.fetchEventsAndCategories();
      setState(() {
        _events = results['events'] ?? [];
        _categories = results['categories'] ?? [];
        _isLoading = false;
        _hasError = false;
      });
    } catch (e) {
      setState(() {
        _hasError = true;
        _isLoading = false;
      });
    }
  }

  List<dynamic> get _filteredEvents {
    List<dynamic> filtered = _events;

    // Filter by category
    if (_selectedCategoryId != 0) {
      filtered = filtered
          .where((event) => event['kategori_id'] == _selectedCategoryId)
          .toList();
    }

    // Filter by search
    if (_searchController.text.isNotEmpty) {
      filtered = filtered.where((event) {
        final title = event['judul_kegiatan']?.toString().toLowerCase() ?? '';
        return title.contains(_searchController.text.toLowerCase());
      }).toList();
    }

    return filtered;
  }

  void _onCategorySelected(int categoryId) {
    setState(() {
      _selectedCategoryId = categoryId;
    });
  }

    @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: Column(
        children: [
          const SizedBox(height: 32),
          CustomAppBar(
            userName: isUserLoading
                ? "Loading..."
                : userError != null
                    ? "User"
                    : userName ?? "User",
            greeting: _getGreeting(),
            onNotificationTap: () {},
            onProfileTap: () {},
            onSearchTap: () {},
            onSearchChanged: (v) {},
          ),
          
          // Category Filter
          CategoryFilter(
            categories: _categories,
            selectedCategoryId: _selectedCategoryId,
            onCategorySelected: _onCategorySelected,
            isLoading: _isLoading,
          ),

          // Loading indicator untuk registration check
          if (_isCheckingRegistration)
            const LinearProgressIndicator(
              backgroundColor: Colors.transparent,
              valueColor: AlwaysStoppedAnimation<Color>(AppTheme.primary),
            ),

          // Content
          Expanded(
            child: EventStates(
              isLoading: _isLoading,
              hasError: _hasError,
              events: _filteredEvents,
              onRetry: _fetchEventsAndCategories,
              registeredEventIds: _registeredEventIds,
            ),
          ),
        ],
      ),
    );
  }
}
