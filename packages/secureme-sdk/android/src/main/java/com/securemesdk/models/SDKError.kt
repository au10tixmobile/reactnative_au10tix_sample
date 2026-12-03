package com.securemesdk.models

sealed class SDKError : Exception() {

    abstract val reason: String

    data class JsonParse(override val reason: String) : SDKError()
    data class SecureMeFailure(override val reason: String) : SDKError()

    val code: String
        get() = when (this) {
            is JsonParse -> "ERROR_JSON_PARSE"
            is SecureMeFailure -> "ERROR_SECURE_ME_FAILURE"
        }

    override val message: String
        get() = reason

    val nsErrorCode: Int
        get() = when (this) {
            is JsonParse -> 1001
            is SecureMeFailure -> 1002
        }
}
