# SecureMe's Terms & Conditions screen drives Markwon entirely through reflection
# (class/method names as strings), so R8 can't see those usages and would strip or
# rename them in minified host apps.
-keep class io.noties.markwon.** { *; }
-dontwarn io.noties.markwon.**
