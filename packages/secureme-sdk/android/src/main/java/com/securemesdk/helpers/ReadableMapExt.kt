package com.securemesdk.helpers

import com.facebook.react.bridge.ReadableMap

fun ReadableMap.getSafeBool(key: String, default: Boolean = false): Boolean {
    if (this.hasKey(key) && !this.isNull(key)) {
        return try {
            this.getBoolean(key)
        } catch (e: Exception) {
            default
        }
    }
    return default
}

fun ReadableMap.getSafeFloat(key: String, default: Float? = null): Float? {
    if (this.hasKey(key) && !this.isNull(key)) {
        return try {
            this.getDouble(key).toFloat()
        } catch (e: Exception) {
            default
        }
    }
    return default
}

fun ReadableMap.getSafeInt(key: String, default: Int = 0): Int {
    if (this.hasKey(key) && !this.isNull(key)) {
        return try {
            this.getInt(key)
        } catch (e: Exception) {
            try {
                this.getDouble(key).toInt()
            } catch (e2: Exception) {
                default
            }
        }
    }
    return default
}

fun ReadableMap.getSafeString(key: String, default: String? = null): String? {
    if (this.hasKey(key) && !this.isNull(key)) {
        return try {
            this.getString(key) ?: default
        } catch (e: Exception) {
            default
        }
    }
    return default
}
