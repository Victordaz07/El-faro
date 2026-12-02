package com.victordiaz.faro

import android.app.Activity
import android.os.CancellationSignal
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.CredentialManagerCallback
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.GetCredentialResponse
import androidx.credentials.exceptions.ClearCredentialException
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.GetCredentialException
import androidx.credentials.exceptions.NoCredentialException
import com.google.android.gms.games.PlayGames
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import java.util.concurrent.Executor

/** Inicio de sesión del teléfono: Google (Credential Manager) y Google Play Juegos. */
class AndroidPlatform(private val act: Activity) : Platform {
    override val versionName: String get() = try { act.packageManager.getPackageInfo(act.packageName, 0).versionName ?: "" } catch (e: Exception) { "" }
    override val deviceName: String get() = android.os.Build.MANUFACTURER + " " + android.os.Build.MODEL + " (Android " + android.os.Build.VERSION.RELEASE + ")"
    private val ui = Executor { act.runOnUiThread(it) }
    private val cm by lazy { CredentialManager.create(act) }
    private fun es() = Lang.code != "en"

    override fun googleSignIn(webClientId: String, cb: (String?, String?) -> Unit) {
        act.runOnUiThread {
            val req = GetCredentialRequest.Builder().addCredentialOption(GetSignInWithGoogleOption.Builder(webClientId).build()).build()
            cm.getCredentialAsync(act, req, CancellationSignal(), ui, object : CredentialManagerCallback<GetCredentialResponse, GetCredentialException> {
                override fun onResult(result: GetCredentialResponse) {
                    val c = result.credential
                    if (c is CustomCredential && c.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL)
                        cb(GoogleIdTokenCredential.createFrom(c.data).idToken, null)
                    else cb(null, if (es()) "No se recibió la cuenta de Google" else "No Google account received")
                }
                override fun onError(e: GetCredentialException) {
                    cb(null, when (e) {
                        is GetCredentialCancellationException -> null
                        is NoCredentialException -> if (es()) "No hay cuenta de Google en este teléfono" else "No Google account on this phone"
                        else -> (if (es()) "No se pudo entrar: " else "Couldn't sign in: ") + (e.message ?: e.type)
                    })
                }
            })
        }
    }

    override fun googleSignOut() {
        act.runOnUiThread {
            cm.clearCredentialStateAsync(ClearCredentialStateRequest(), CancellationSignal(), ui, object : CredentialManagerCallback<Void?, ClearCredentialException> {
                override fun onResult(result: Void?) {}
                override fun onError(e: ClearCredentialException) {}
            })
        }
    }

    /** Play Juegos queda activo cuando `game_services_project_id` (res/values/games.xml) tiene el id de Play Console. */
    override val playGamesReady: Boolean get() = gamesId().isNotEmpty()
    private fun gamesId(): String {
        val id = act.resources.getIdentifier("game_services_project_id", "string", act.packageName)
        return if (id == 0) "" else act.getString(id).trim()
    }

    override fun playGamesSignIn(cb: (String?, String?) -> Unit) {
        if (!playGamesReady) { cb(null, null); return }
        act.runOnUiThread {
            PlayGames.getGamesSignInClient(act).signIn().addOnCompleteListener { t ->
                if (t.isSuccessful && t.result.isAuthenticated)
                    PlayGames.getPlayersClient(act).currentPlayer.addOnCompleteListener { p -> cb(if (p.isSuccessful) p.result.displayName else "", null) }
                else cb(null, if (es()) "No se pudo conectar con Play Juegos" else "Couldn't connect to Play Games")
            }
        }
    }
}
