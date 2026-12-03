package com.securemesdk.secureme

import android.app.Dialog
import android.graphics.Color
import android.os.Bundle
import android.util.Log
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import androidx.activity.OnBackPressedCallback
import androidx.fragment.app.Fragment
import com.au10tix.sdk.commons.Au10Error
import com.au10tix.sdk.core.Au10xCore
import com.au10tix.sdk.security.config.SuspiciousConfig
import com.au10tix.sdk.protocol.FeatureSessionError
import com.au10tix.sdk.protocol.FeatureSessionResult
import com.au10tix.secureMe.SecureMe
import com.au10tix.secureMe.SecureMeResult
import com.au10tix.secureMe.callback.SecureMeCallback
import com.au10tix.secureMe.callback.SecureMePrepareCallback
import com.au10tix.secureMe.configurations.SMConfig
import com.au10tix.secureMe.configurations.SMFlow
import com.facebook.react.bridge.ReadableMap
import com.google.android.material.bottomsheet.BottomSheetBehavior
import com.google.android.material.bottomsheet.BottomSheetDialog
import com.google.android.material.bottomsheet.BottomSheetDialogFragment
import com.securemesdk.helpers.getSafeBool
import com.securemesdk.helpers.getSafeFloat
import com.securemesdk.helpers.getSafeInt
import com.securemesdk.helpers.getSafeString
import com.securemesdk.helpers.parseSessionData
import com.securemesdk.models.SDKError

class SecureMeBottomSheet : BottomSheetDialogFragment() {

    private var containerId = View.generateViewId()
    private var secureMe: SecureMe? = null
    private var fragment: Fragment? = null
    private var workFlowResponse: String = ""
    private var flow: SMFlow? = null
    private var config: SMConfig? = null

    var onSuccessAction: ((Boolean) -> Unit)? = null
    var onErrorAction: ((SDKError) -> Unit)? = null

    companion object {
        private const val TAG = "SecureMe"
    }

    fun setup(workFlowResponse: String, flowMap: ReadableMap?, configMap: ReadableMap?) {
        this.workFlowResponse = workFlowResponse

        if (flowMap != null && flowMap.toHashMap().isNotEmpty()) {
            flow = createFlow(flowMap)
        }
        if (configMap != null && configMap.toHashMap().isNotEmpty()) {
            config = createConfig(configMap)
        }
    }

    override fun onCreateDialog(savedInstanceState: Bundle?): Dialog {
        val dialog = super.onCreateDialog(savedInstanceState) as BottomSheetDialog
        dialog.setOnShowListener { dialogInterface ->
            val bottomSheetDialog = dialogInterface as BottomSheetDialog
            val bottomSheet =
                bottomSheetDialog.findViewById<FrameLayout>(com.google.android.material.R.id.design_bottom_sheet)

            dialog.window?.setDimAmount(0f)

            bottomSheet?.let { sheet ->
                sheet.setBackgroundColor(Color.TRANSPARENT)

                val behavior = BottomSheetBehavior.from(sheet)
                val layoutParams = sheet.layoutParams
                layoutParams.height = ViewGroup.LayoutParams.MATCH_PARENT
                sheet.layoutParams = layoutParams

                behavior.state = BottomSheetBehavior.STATE_EXPANDED
                behavior.isDraggable = false
            }
        }

        val backCallback = object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                dismissAllowingStateLoss()
            }
        }

        dialog.onBackPressedDispatcher.addCallback(this, backCallback)
        return dialog
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        isCancelable = false
    }

    override fun onCreateView(
        inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?
    ): View {
        val programmaticContainer = FrameLayout(requireContext()).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT
            )
            id = containerId
        }

        return programmaticContainer
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        try {
            Au10xCore.getInstance(requireContext()).setHost("reactNative")
            val (sessionToken, accessToken, assets) = parseSessionData(workFlowResponse)
            secureMe = SecureMe(
                requireActivity(),
                accessToken,
                sessionToken,
                assets,
                object : SecureMePrepareCallback {
                    override fun onPrepared(secureMe: SecureMe) {
                        fragment = secureMe.createUI(
                            flow, config, object : SecureMeCallback {
                                override fun onUpdate(
                                    event: String?, result: FeatureSessionResult?
                                ) {
                                    Log.d(TAG, "SecureMe update: $event")
                                }

                                override fun onComplete(result: SecureMeResult?) {
                                    Log.d(TAG, "SecureMe сomplete")
                                    onSuccessAction?.invoke(true)
                                    close()
                                }

                                override fun onError(error: FeatureSessionError) {
                                    Log.e(TAG, "SecureMe error: ${error?.errorMessage}")

                                    if (error.severity != FeatureSessionError.SEVERITY_WARNING) {
                                        onErrorAction?.invoke(SDKError.SecureMeFailure("${error?.errorMessage}"))
                                        close()
                                    }
                                }
                            })
                        activity?.runOnUiThread {
                            if (isAdded && !isDetached) {
                                try {
                                    if (fragment != null) {
                                        childFragmentManager.beginTransaction()
                                            .replace(containerId, fragment!!).commit()
                                    } else {
                                        val message = "fragment is null"
                                        Log.e(TAG, message)

                                        onErrorAction?.invoke(SDKError.SecureMeFailure(message))
                                        close()
                                    }
                                } catch (e: Exception) {
                                    onErrorAction?.invoke(SDKError.SecureMeFailure("Failed to commit fragment transaction: ${e.message}"))
                                }
                            }
                        }
                    }

                    override fun onError(error: Au10Error?) {
                        Log.e(TAG, "error: ${error?.message}")

                        onErrorAction?.invoke(SDKError.SecureMeFailure("${error?.message}"))
                        close()
                    }
                })
        } catch (e: Exception) {
            Log.e(TAG, "error: ${e.message}")
            onErrorAction?.invoke(SDKError.SecureMeFailure(e.message ?: ""))
            close()
        }
    }

    override fun onDestroy() {
        secureMe?.destroy()
        secureMe = null
        fragment = null
        super.onDestroy()
    }

    private fun createFlow(map: ReadableMap) = SMFlow().apply {
        map.getMap("afl")?.let { innerMap ->
            this.withAFL(
                innerMap.getSafeBool("enabled"),
                innerMap.getSafeBool("showIntro"),
                innerMap.getSafeBool("enableFileUpload"),
                innerMap.getSafeBool("sendFeatureResult")
            )
        }

        map.getMap("sdcBack")?.let { innerMap ->
            this.withBackSDC(
                innerMap.getSafeBool("enabled"),
                innerMap.getSafeBool("enableFileUpload"),
                innerMap.getSafeBool("sendFeatureResult")
            )
        }

        map.getMap("sdcFront")?.let { innerMap ->
            this.withFrontSDC(
                innerMap.getSafeBool("enabled"),
                innerMap.getSafeBool("showIntro"),
                innerMap.getSafeBool("enableFileUpload")
            )
        }

        map.getMap("nfc")?.let { innerMap ->
            this.withNFC(
                innerMap.getSafeBool("enabled"),
                innerMap.getSafeBool("enableFileUpload"),
                innerMap.getSafeBool("sendFeatureResult")
            )
        }

        map.getMap("pfl")?.let { innerMap ->
            this.withPFL(
                innerMap.getSafeBool("enabled"),
                innerMap.getSafeBool("showIntro"),
                innerMap.getSafeBool("sendFeatureResult")
            )
        }

        map.getMap("poa")?.let { innerMap ->
            this.withPOA(
                innerMap.getSafeBool("enabled"),
                innerMap.getSafeBool("showIntro"),
                innerMap.getSafeBool("enableFileUpload"),
                innerMap.getSafeBool("sendFeatureResult")
            )
        }

        map.getMap("videoSession")?.let { innerMap ->
            this.withVideoSession(
                innerMap.getSafeBool("enabled"),
                innerMap.getSafeBool("showIntro"),
                innerMap.getSafeBool("sendFeatureResult")
            )
        }

        map.getMap("voiceConsent")?.let { voiceMap ->
            this.withVoiceConsent(
                voiceMap.getSafeBool("enabled"),
                voiceMap.getSafeBool("showIntro"),
                voiceMap.getSafeBool("sendFeatureResult")
            )
        }
    }

    private fun createConfig(map: ReadableMap) = map.run {

        val suspiciousConfig = map.getMap("suspiciousConfig")?.let {
            createSuspiciousConfig(it)
        }

        SMConfig(
            p0 = map.getSafeBool("withPflDetectionDelay"),
            p1 = map.getSafeInt("pflDelaySecs"),
            p2 = map.getSafeBool("sendResults"),
            p3 = map.getSafeString("voiceConsentText"),
            p4 = map.getSafeInt("voiceConsentSessionTime"),
            p5 = map.getSafeInt("videoSessionConsentTime"),
            p6 = map.getSafeInt("videoSessionIDTime"),
            p7 = map.getSafeBool("videoSessionAskUserConsent"),
            p8 = suspiciousConfig
        )
    }

    private fun createSuspiciousConfig(map: ReadableMap): SuspiciousConfig {
        return SuspiciousConfig().apply {

            map.getSafeInt("checkInterval").let {
                this.checkInterval = it
            }

            map.getSafeFloat("fastFilterThreshold")?.let {
                this.fastFilterThreshold = it
            }

            map.getSafeFloat("pixelPerfectThreshold")?.let {
                this.pixelPerfectThreshold = it
            }

            map.getSafeFloat("preFilterThreshold")?.let {
                this.preFilterThreshold = it
            }

            map.getSafeFloat("stillDeviceThreshold")?.let {
                this.stillDeviceThreshold = it
            }
        }
    }

    private fun close() {
        activity?.runOnUiThread {
            if (isAdded) {
                dismissAllowingStateLoss()
            }
        }
    }
}
