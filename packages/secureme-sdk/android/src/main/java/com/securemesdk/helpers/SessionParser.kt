package com.securemesdk.helpers

import com.securemesdk.models.SDKError
import org.json.JSONArray
import org.json.JSONObject

fun parseSessionData(jsonString: String): Triple<String, String, JSONArray> {
    try {
        val rootObject = JSONObject(jsonString)

        val responseObject = rootObject.getJSONObject("response")

        val session = responseObject.getString("session")
        val accessToken = responseObject.getString("accessToken")
        val assets = responseObject.getJSONArray("assets")

        return Triple(session, accessToken, assets)
    } catch (e: Exception) {
        throw SDKError.JsonParse(e.message ?: "")
    }
}
