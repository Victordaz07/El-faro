package com.victordiaz.faro

import android.os.Bundle
import com.badlogic.gdx.backends.android.AndroidApplication
import com.badlogic.gdx.backends.android.AndroidApplicationConfiguration

class AndroidLauncher : AndroidApplication() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val cfg = AndroidApplicationConfiguration().apply {
            useImmersiveMode = true
            useAccelerometer = false
            useCompass = false
        }
        val platform = AndroidPlatform(this)
        if (platform.playGamesReady) com.google.android.gms.games.PlayGamesSdk.initialize(this)
        initialize(FaroGame(platform), cfg)
    }
}
