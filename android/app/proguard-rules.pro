# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# Firebase Authentication
-keep class com.google.firebase.auth.** { *; }
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }
-keep class com.google.firebase.auth.FirebaseAuth { *; }
-keep class com.google.firebase.auth.PhoneAuthProvider { *; }
-keep class com.google.firebase.auth.PhoneAuthCredential { *; }
-dontwarn com.google.firebase.**


# Keep Razorpay AnalyticsEvent class and related annotations
-keep class com.razorpay.** { *; }
-keepclassmembers class com.razorpay.** { *; }

# Keep annotation classes
-keep class proguard.annotation.Keep { *; }
-keep class proguard.annotation.KeepClassMembers { *; }

# Razorpay - Keep all classes
-keep class com.razorpay.** { *; }
-dontwarn com.razorpay.**

# (Optional) Keep the annotations if they exist
-keep @interface proguard.annotation.Keep
-keep @interface proguard.annotation.KeepClassMembers



# Add this to your android/app/proguard-rules.pro file

# Keep Firebase Auth related classes
-keepattributes Signature
-keepattributes *Annotation*
-keepattributes EnclosingMethod
-keepattributes InnerClasses

# Firebase Auth
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }

# React Native Firebase specific rules
-keep class io.invertase.firebase.** { *; }
-dontwarn io.invertase.firebase.**

# For Phone Authentication specifically
-keep class com.google.android.gms.auth.api.phone.** { *; }
-keep class com.google.android.gms.common.** { *; }

# Keep ReactNativeFirebaseAuthPhoneModule
-keep class io.invertase.firebase.auth.** { *; }

# Keep Firebase Phone Auth related classes
-keepattributes *Annotation*
-keepattributes Signature
-keep class com.google.android.gms.auth.api.phone.** { *; }
-keep class com.google.android.gms.common.ConnectionResult { *; }
-keep class com.google.android.gms.common.api.Status { *; }
-keep class com.google.android.gms.tasks.** { *; }
-keep class com.google.firebase.auth.PhoneAuthCredential { *; }
-keep class com.google.firebase.auth.PhoneAuthProvider$ForceResendingToken { *; }
-keep class com.google.firebase.auth.PhoneAuthProvider$OnVerificationStateChangedCallbacks { *; }

# Keep reCAPTCHA related classes
-keep class com.google.android.recaptcha.** { *; }
-keep class com.google.android.gms.safetynet.** { *; }

