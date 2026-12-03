package com.securemesdk

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap
import com.securemesdk.models.SDKError
import com.securemesdk.secureme.SecureMeBottomSheet

class SecuremeSdkModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        private const val TAG = "SecureMe"
    }

    override fun getName(): String {
        return "SecuremeSdk"
    }

    @ReactMethod
    fun start(
        workFlowResponse: String, flowMap: ReadableMap, configMap: ReadableMap, promise: Promise
    ) {
        try {
            val activity = this.reactApplicationContext.currentActivity

            if (activity is androidx.fragment.app.FragmentActivity) {

                activity.runOnUiThread {
                    val bottomSheet = SecureMeBottomSheet()
                    bottomSheet.setup(
                        workFlowResponse = workFlowResponse,
                        flowMap = flowMap,
                        configMap = configMap
                    )

                    bottomSheet.onSuccessAction = { success ->
                        promise.resolve(success)
                    }

                    bottomSheet.onErrorAction = { error ->
                        promise.reject(error.code, error.message)
                    }

                    bottomSheet.show(activity.supportFragmentManager, TAG)
                }
            } else {
                val error =
                    SDKError.SecureMeFailure("Current activity is null or not a FragmentActivity")
                promise.reject(error.code, error.message)
            }
        } catch (e: Exception) {
            val error = SDKError.SecureMeFailure(e.message ?: "")
            promise.reject(error.code, error.message)
        }
    }
}
