import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:NeoWest/helpers/theme_global.dart';
import '../services/auth_service.dart';

class OtpScreen extends StatefulWidget {
  const OtpScreen({super.key});

  @override
  State<OtpScreen> createState() => _OtpScreenState();
}

class _OtpScreenState extends State<OtpScreen> {
  final _pin1 = TextEditingController();
  final _pin2 = TextEditingController();
  final _pin3 = TextEditingController();
  final _pin4 = TextEditingController();
  final _pin5 = TextEditingController();
  final _pin6 = TextEditingController();

  bool _isLoading = false;

  @override
  void dispose() {
    _pin1.dispose();
    _pin2.dispose();
    _pin3.dispose();
    _pin4.dispose();
    _pin5.dispose();
    _pin6.dispose();
    super.dispose();
  }

  void _showError(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.red,
      ),
    );
  }

  void _showSuccess(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.green,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final args = ModalRoute.of(context)!.settings.arguments as Map?;
    final email = args?["email"];
    final token = args?["token"];

    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: SingleChildScrollView(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const SizedBox(height: 16),

                // Back Button
                Align(
                  alignment: Alignment.centerLeft,
                  child: IconButton(
                    color: AppTheme.secondary,
                    icon: const Icon(
                      Icons.arrow_back_ios,
                      color: AppTheme.primary,
                    ),
                    onPressed: () => Navigator.of(context).pop(),
                  ),
                ),
                const SizedBox(height: 16),

                const VerificationHeader(),
                const SizedBox(height: 40),

                _buildOtpFields(),
                const SizedBox(height: 40),

                _buildVerifyButton(token, email),
                const SizedBox(height: 24),

                _buildResendCodeSection(),
                const SizedBox(height: 32),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildOtpFields() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          "Enter OTP Code",
          style: AppTheme.textTheme.displaySmall?.copyWith(
            color: Colors.black87,
            fontSize: 14,
          ),
        ),
        const SizedBox(height: 12),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            _buildOtpBox(_pin1),
            _buildOtpBox(_pin2),
            _buildOtpBox(_pin3),
            _buildOtpBox(_pin4),
            _buildOtpBox(_pin5),
            _buildOtpBox(_pin6),
          ],
        ),
      ],
    );
  }

  Widget _buildOtpBox(TextEditingController controller) {
    return SizedBox(
      height: 64,
      width: 48,
      child: TextFormField(
        controller: controller,
        onChanged: (value) {
          if (value.isNotEmpty) {
            FocusScope.of(context).nextFocus();
          }
        },
        keyboardType: TextInputType.number,
        textAlign: TextAlign.center,
        inputFormatters: [
          LengthLimitingTextInputFormatter(1),
          FilteringTextInputFormatter.digitsOnly,
        ],
        style: AppTheme.textTheme.displayMedium?.copyWith(
          fontSize: 18,
          color: Colors.black,
        ),
        decoration: InputDecoration(
          filled: true,
          fillColor: Colors.grey[50],
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: BorderSide.none,
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: BorderSide(color: Colors.grey[300]!),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: const BorderSide(color: AppTheme.primary, width: 2),
          ),
          errorBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: const BorderSide(color: Colors.red),
          ),
          contentPadding: const EdgeInsets.symmetric(vertical: 16),
        ),
      ),
    );
  }

  Widget _buildVerifyButton(String? token, String? email) {
    return SizedBox(
      width: double.infinity,
      height: 56,
      child: ElevatedButton(
        onPressed: _isLoading
            ? null
            : () async {
                final otp =
                    "${_pin1.text}${_pin2.text}${_pin3.text}${_pin4.text}${_pin5.text}${_pin6.text}";

                if (otp.length < 6) {
                  _showError("Please enter the complete OTP code");
                  return;
                }

                setState(() {
                  _isLoading = true;
                });

                try {
                  final res = await AuthService().verifyOtp(otp, token ?? "");

                  setState(() {
                    _isLoading = false;
                  });

                  if (res["message"] == "Account verified successfully") {
                    _showSuccess("Account successfully verified");
                    Navigator.pushReplacementNamed(context, '/login');
                  } else {
                    _showError(res["message"] ?? "Invalid OTP code");
                  }
                } catch (e) {
                  setState(() {
                    _isLoading = false;
                  });
                  _showError("Verification failed: $e");
                }
              },
        style: ElevatedButton.styleFrom(
          backgroundColor: AppTheme.primary,
          foregroundColor: Colors.white,
          elevation: 2,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          shadowColor: AppTheme.primary,
        ),
        child: _isLoading
            ? const SizedBox(
                height: 20,
                width: 20,
                child: CircularProgressIndicator(
                  strokeWidth: 2,
                  valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                ),
              )
            : Text(
                "Verify",
                style: AppTheme.textTheme.displayMedium?.copyWith(
                  fontSize: 14,
                  color: AppTheme.textSecondary,
                ),
              ),
      ),
    );
  }

  Widget _buildResendCodeSection() {
    return Center(
      child: Text.rich(
        TextSpan(
          style: AppTheme.textTheme.displayMedium?.copyWith(
            fontSize: 14,
            color: Colors.grey,
          ),
          text: "Didn't receive the code? ",
          children: <TextSpan>[
            TextSpan(
              text: "Resend",
              style: AppTheme.textTheme.displayMedium?.copyWith(
                fontSize: 14,
                color: AppTheme.primary,
              ),
              // recognizer: TapGestureRecognizer()
              //   ..onTap = () {
              //     // Add resend OTP logic here
              //   },
            ),
          ],
        ),
      ),
    );
  }
}

class VerificationHeader extends StatelessWidget {
  const VerificationHeader({super.key});

  @override
  Widget build(BuildContext context) {
    final args = ModalRoute.of(context)!.settings.arguments as Map?;
    final email = args?["email"];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.center,
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        // Title
        Text(
          "OTP Verification",
          style: AppTheme.textTheme.displayLarge?.copyWith(color: Colors.black),
        ),

        const SizedBox(height: 16),

        Text(
          "We've sent a 6-digit verification code to your email",
          style: AppTheme.textTheme.displaySmall?.copyWith(
            color: Colors.grey[600],
            height: 1.5,
          ),
          textAlign: TextAlign.center,
        ),

        const SizedBox(height: 8),

        if (email != null)
          Text(
            email,
            style: AppTheme.textTheme.displayMedium?.copyWith(
              color: AppTheme.primary,
              fontSize: 14,
            ),
            textAlign: TextAlign.center,
          ),
      ],
    );
  }
}