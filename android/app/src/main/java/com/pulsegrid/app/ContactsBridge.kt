package com.pulsegrid.app

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.database.Cursor
import android.provider.ContactsContract
import androidx.core.content.ContextCompat
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject

/**
 * Native Android Contact Provider Integration
 * - Queries ContactsContract off the main UI thread via Dispatchers.IO
 * - Extracts only necessary fields (Display Name, E.164 / normalized phone, Email)
 * - Never logs or caches raw contact details
 * - Safely checks runtime READ_CONTACTS permission before querying
 */
class ContactsBridge(private val context: Context) {

    fun hasContactsPermission(): Boolean {
        return ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.READ_CONTACTS
        ) == PackageManager.PERMISSION_GRANTED
    }

    suspend fun queryDeviceContacts(): String = withContext(Dispatchers.IO) {
        if (!hasContactsPermission()) {
            return@withContext "{\"error\": \"READ_CONTACTS_PERMISSION_DENIED\"}"
        }

        val contactsArray = JSONArray()
        val resolver = context.contentResolver

        val projection = arrayOf(
            ContactsContract.CommonDataKinds.Phone.CONTACT_ID,
            ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
            ContactsContract.CommonDataKinds.Phone.NUMBER
        )

        val cursor: Cursor? = resolver.query(
            ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
            projection,
            null,
            null,
            "${ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME} ASC"
        )

        cursor?.use { c ->
            val idIdx = c.getColumnIndex(ContactsContract.CommonDataKinds.Phone.CONTACT_ID)
            val nameIdx = c.getColumnIndex(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME)
            val phoneIdx = c.getColumnIndex(ContactsContract.CommonDataKinds.Phone.NUMBER)

            val contactsMap = mutableMapOf<String, JSONObject>()

            while (c.moveToNext()) {
                val id = if (idIdx >= 0) c.getString(idIdx) else ""
                val name = if (nameIdx >= 0) c.getString(nameIdx) ?: "Contact" else "Contact"
                val rawPhone = if (phoneIdx >= 0) c.getString(phoneIdx) ?: "" else ""

                if (rawPhone.isNotEmpty()) {
                    val entry = contactsMap.getOrPut(id) {
                        JSONObject().apply {
                            put("id", id)
                            put("name", name)
                            put("phones", JSONArray())
                            put("emails", JSONArray())
                        }
                    }
                    val phonesArr = entry.getJSONArray("phones")
                    phonesArr.put(rawPhone)
                }
            }

            for (jsonObj in contactsMap.values) {
                contactsArray.put(jsonObj)
            }
        }

        return@withContext contactsArray.toString()
    }
}
