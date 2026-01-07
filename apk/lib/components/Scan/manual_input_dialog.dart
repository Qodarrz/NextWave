import 'package:flutter/material.dart';
import 'package:NeoWest/helpers/theme_global.dart';
import 'success_dialog.dart';

class ManualInputDialog extends StatefulWidget {
  const ManualInputDialog({super.key});

  @override
  State<ManualInputDialog> createState() => _ManualInputDialogState();
}

class _ManualInputDialogState extends State<ManualInputDialog> {
  final TextEditingController _codeController = TextEditingController();

  @override
  Widget build(BuildContext context) {
    return Dialog(
      backgroundColor: AppTheme.background,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
      ),
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              "Input Manual Kode",
              style: AppTheme.textTheme.displayLarge?.copyWith(
                fontSize: 22,
              ),
            ),
            
            const SizedBox(height: 16),
            
            Text(
              "Masukkan kode secara manual",
              style: AppTheme.textTheme.bodyMedium?.copyWith(
                color: AppTheme.textThirdy.withOpacity(0.7),
              ),
            ),
            
            const SizedBox(height: 20),
            
            TextField(
              controller: _codeController,
              decoration: InputDecoration(
                labelText: "Kode",
                labelStyle: AppTheme.textTheme.bodyMedium?.copyWith(
                  color: AppTheme.textThirdy.withOpacity(0.6),
                ),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(12),
                  borderSide: BorderSide(
                    color: AppTheme.primary.withOpacity(0.3),
                  ),
                ),
                focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(12),
                  borderSide: BorderSide(
                    color: AppTheme.primary,
                  ),
                ),
                filled: true,
                fillColor: AppTheme.primary.withOpacity(0.02),
              ),
              style: AppTheme.textTheme.bodyMedium,
            ),
            
            const SizedBox(height: 24),
            
            Row(
              children: [
                Expanded(
                  child: TextButton(
                    onPressed: () => Navigator.pop(context),
                    style: TextButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                      backgroundColor: AppTheme.primary.withOpacity(0.05),
                    ),
                    child: Text(
                      "Batal",
                      style: AppTheme.textTheme.bodyLarge?.copyWith(
                        color: AppTheme.primary,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ),
                
                const SizedBox(width: 12),
                
                Expanded(
                  child: ElevatedButton(
                    onPressed: () {
                      _submitManualCode();
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppTheme.primary,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    child: Text(
                      "Submit",
                      style: AppTheme.textTheme.labelLarge,
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  void _submitManualCode() {
    final code = _codeController.text.trim();
    if (code.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            "Masukkan kode terlebih dahulu",
            style: AppTheme.textTheme.bodyMedium?.copyWith(
              color: Colors.white,
            ),
          ),
          backgroundColor: Colors.red,
          behavior: SnackBarBehavior.floating,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
        ),
      );
      return;
    }

    // Process the manual code
    Navigator.pop(context);
    
    // Show success dialog
    showDialog(
      context: context,
      builder: (context) => SuccessDialog(
        code: code,
        onClose: () {
          Navigator.pop(context);
        }, response: {},
      ),
    );
  }

  @override
  void dispose() {
    _codeController.dispose();
    super.dispose();
  }
}