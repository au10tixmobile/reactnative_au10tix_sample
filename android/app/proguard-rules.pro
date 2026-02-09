# ------------------------------
# ProGuard rules for Secure.Me SDK
# ------------------------------

# Keep all SDK classes and methods (prevent obfuscation)
-keep class com.secureme.** { *; }
-keep class com.au10tix.** { *; }

# Keep annotations used by SDK (if any)
-keepattributes *Annotation*

# Keep model classes (often used via reflection)
-keepclassmembers class * {
    @com.google.gson.annotations.SerializedName <fields>;
}

# Keep native methods (Secure.Me might use JNI)
-keepclasseswithmembernames class * {
    native <methods>;
}

# Keep enums (used in SDK configuration)
-keepclassmembers enum * {
    public static **[] values();
    public static ** valueOf(java.lang.String);
}

# Keep all activities declared in AndroidManifest.xml
-keep public class * extends android.app.Activity

# Optional: keep all fragments (if SDK uses them)
-keep public class * extends androidx.fragment.app.Fragment

# ------------------------------
# End of Secure.Me SDK ProGuard rules
# ------------------------------

# Add any project specific keep options here:

