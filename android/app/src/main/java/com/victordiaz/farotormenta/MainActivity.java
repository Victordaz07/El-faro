package com.victordiaz.farotormenta;

import android.os.Bundle;
import android.view.WindowManager;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;

/**
 * Faro en la Tormenta (Capacitor). Pantalla completa: se esconden la barra de estado y la de navegación
 * (vuelven deslizando desde el borde) y la pantalla no se apaga mientras el juego está abierto.
 */
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // El plugin de la cuenta de Google necesita Firebase iniciado. Si todavía no está android/app/google-services.json,
        // se inicia con datos mínimos para que la app no se cierre (el botón «Conectar con Google» avisará que no pudo).
        try {
            if (FirebaseApp.getApps(this).isEmpty() && getResources().getIdentifier("google_app_id", "string", getPackageName()) == 0) {
                FirebaseApp.initializeApp(this, new FirebaseOptions.Builder()
                    .setApiKey("AIzaSyDiv7wN2vx1aF8bOZrOkCKBpV2oJvoGm_Y")
                    .setApplicationId("1:000000000000:android:0000000000000000")
                    .setProjectId("faro-tormenta-4427b")
                    .build());
            }
        } catch (Exception ignored) { }
        registerPlugin(AlbaPlugin.class);
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        immersive();
        // «Atrás» (botón o gesto): se manda directo al juego, sin depender del plugin App. Se agrega después
        // que el del plugin, así que este se atiende primero y el del plugin no se repite.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().evaluateJavascript("window.__faroBack && window.__faroBack()", null);
                }
            }
        });
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) immersive();
    }

    private void immersive() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }
}
