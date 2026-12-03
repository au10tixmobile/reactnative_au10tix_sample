package com.Au10tixSecureMeSampleApp

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.securemesdk.SecuremeSdkPackage

class MainApplication : Application(), ReactApplication {
    override val reactHost: ReactHost
        get() = lazy<ReactHost> {
            val packageList = PackageList(this)
            packageList.packages.add(SecuremeSdkPackage())  
            getDefaultReactHost(
                applicationContext,
                packageList.packages
            )
        }.value

    override fun onCreate() {
        super.onCreate()
        loadReactNative(this)
    }
}
