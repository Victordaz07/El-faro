package com.victordiaz.faro

import com.badlogic.gdx.Gdx
import com.badlogic.gdx.graphics.GL20
import com.badlogic.gdx.graphics.Mesh
import com.badlogic.gdx.graphics.VertexAttribute
import com.badlogic.gdx.graphics.VertexAttributes
import com.badlogic.gdx.graphics.glutils.ShaderProgram
import com.badlogic.gdx.utils.Disposable

/** Mar estilizado en la GPU (mismo shader que la versión web: franjas de profundidad, espuma, haz del faro, hielo y lava). */
class WaterRenderer : Disposable {
    private val vert = """
        attribute vec2 a_position;
        void main(){ gl_Position = vec4(a_position, 0.0, 1.0); }
    """.trimIndent()

    private val frag = """
#ifdef GL_ES
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#endif
// Agua estilizada (como Wind Waker / Monument Valley): plana, sin reflejos ni relieve.
// Franjas de color por profundidad, líneas de espuma en la orilla y dibujos de espuma a la deriva.
uniform vec2 uRes;      // resolución en píxeles
uniform float uT;       // tiempo
uniform vec2 uC;        // centro del mundo en píxeles
uniform float uS;       // píxeles por unidad de mundo
uniform vec3 uDeep, uShal, uTint;
uniform float uLamp, uLampOn, uFlash, uIce, uLava, uQ;
uniform vec3 uBeam;     // color de la luz del faro
uniform float uScroll, uShipMode; // Travesía: el mar avanza y no hay isla

// Hash sin seno: en GPUs de celular el seno con números grandes se ve en bloques
float h(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float n(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++) { s += a * n(p); p = m * p; a *= 0.5; }
  return s;
}
// Borde nítido pero suave (1.5 px) para que las franjas no se vean dentadas
float edge(float d, float px){ return smoothstep(-px, px, d); }

void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 w = (frag - uC) / uS;
  float px = 1.5 / uS;                       // un píxel y medio en unidades del juego
  float t = uT;

  // Distancia a la orilla: la isla se ve como elipse achatada por la cámara (en la Travesía no hay isla)
  float re = uShipMode > 0.5 ? 400.0 : length(vec2(w.x, (w.y - 3.0) / 0.62));
  vec2 w0 = w;
  w = w - vec2(0.0, uScroll); // el mar se desplaza mientras el barco avanza
  float a = atan(w.y - 3.0, w.x);
  float wob = (fbm(vec2(a * 3.0, t * 0.15)) - 0.5) * 14.0 + (fbm(w * 0.012 + t * 0.02) - 0.5) * 22.0;

  // 1) Franjas de color por profundidad (pocos tonos, bordes limpios)
  vec3 c0 = mix(uShal * 1.25, uTint * 0.55, 0.25);   // junto a la orilla
  vec3 c1 = uShal * 1.02;
  vec3 c2 = mix(uShal, uDeep, 0.55);
  vec3 c3 = uDeep;
  float d = re + wob;
  vec3 col = c3;
  col = mix(col, c2, 1.0 - edge(d - 175.0, px * 3.0));
  col = mix(col, c1, 1.0 - edge(d - 108.0, px * 2.0));
  col = mix(col, c0, 1.0 - edge(d - 66.0, px * 2.0));

  // Sombras de nubes, grandes y muy suaves
  float cl = fbm(w * 0.0035 + vec2(t * 0.01, t * 0.006));
  col *= mix(0.84, 1.03, smoothstep(0.3, 0.7, cl));

  // 3) Dibujos de espuma a la deriva: trazos curvos que aparecen y se desvanecen
  vec2 fp = w * 0.016 + vec2(t * 0.018, t * 0.011);
  float f1 = fbm(fp);
  float line = 1.0 - smoothstep(0.0, 0.018 + px * 0.012, abs(f1 - 0.52));
  float mask = smoothstep(0.55, 0.7, fbm(w * 0.006 - vec2(t * 0.01, -t * 0.008) + 9.0));
  float life = 0.5 + 0.5 * sin(t * 0.6 + f1 * 12.0);
  float drift = line * mask * life * smoothstep(55.0, 90.0, re);
  col = mix(col, vec3(0.8, 0.9, 1.0), drift * 0.45);

  // Brillo del haz del faro sobre el agua (plano, sin destellos)
  vec2 dl = w0 - vec2(0.0, -48.0);
  float ang = atan(dl.y, dl.x);
  float da = abs(mod(ang - uLamp + 3.14159, 6.28318) - 3.14159);
  float cone = smoothstep(0.22, 0.0, da) * smoothstep(340.0, 30.0, length(dl)) * uLampOn;
  col += uBeam * cone * 0.16;

  // Hielo: témpanos planos con borde claro
  if (uIce > 0.0) {
    float f0 = fbm(w * 0.016 + vec2(t * 0.004, 0.0));
    float far = smoothstep(70.0, 100.0, re);
    float fl = edge(f0 - 0.66, 0.006) * far;
    float rim = (edge(f0 - 0.64, 0.006) * far - fl);
    col = mix(col, vec3(0.8, 0.89, 0.96), fl * 0.9 * uIce);
    col = mix(col, vec3(0.93, 0.97, 1.0), rim * 0.8 * uIce);
  }
  // Lava: grietas brillantes bajo el agua
  if (uLava > 0.0) {
    float v = fbm(w * 0.01 + vec2(0.0, t * 0.01));
    float crack = pow(1.0 - abs(v * 2.0 - 1.0), 40.0);
    col += vec3(1.0, 0.35, 0.06) * crack * (0.35 + 0.3 * sin(t * 2.0 + v * 20.0)) * uLava;
  }

  // Travesía: franja clara alrededor del barco
  if (uShipMode > 0.5 && uShipMode < 1.5) col = mix(col, c1, (1.0 - smoothstep(30.0, 90.0, length(vec2(w0.x, w0.y * 0.8)))) * 0.6);
  // Costa: el mar se aclara y se vuelve menos profundo hacia la muralla (la costa está abajo, en y = 0)
  if (uShipMode > 1.5) col = mix(col, c1, smoothstep(-210.0, -10.0, w0.y) * 0.55);
  // 2) Líneas de espuma de la orilla: una fija pegada a la roca y dos que se alejan y se apagan
  float shore = 1.0 - edge(abs(re - 44.0 - (fbm(vec2(a * 5.0, t * 0.5)) - 0.5) * 5.0) - 2.6, px);
  float foam = shore * (0.55 + 0.45 * step(0.35, fbm(vec2(a * 7.0, t * 0.3))));
  for (int k = 0; k < 2; k++) {
    float ph = fract(t * 0.22 + float(k) * 0.5);
    float rr = 48.0 + ph * 34.0 + (fbm(vec2(a * 4.0 + float(k) * 3.0, t * 0.2)) - 0.5) * 6.0;
    float ring = 1.0 - edge(abs(re - rr) - 1.6 * (1.0 - ph * 0.5), px);
    float dash = step(0.42, fbm(vec2(a * 9.0 + float(k) * 7.0, ph * 2.0)));
    foam = max(foam, ring * dash * (1.0 - ph));
  }
  if (uShipMode > 0.5) foam = 0.0;
  col = mix(col, vec3(0.9, 0.96, 1.0), clamp(foam, 0.0, 1.0) * 0.85);

  col += uFlash * vec3(0.45, 0.5, 0.62);
  gl_FragColor = vec4(col, 1.0);
}

    """.trimIndent()

    private val shader = run { ShaderProgram.pedantic = false; ShaderProgram(vert, frag) }.also { if (!it.isCompiled) throw RuntimeException("Shader del mar: " + it.log) }
    private val mesh = Mesh(true, 3, 0, VertexAttribute(VertexAttributes.Usage.Position, 2, "a_position")).also {
        it.setVertices(floatArrayOf(-1f, -1f, 3f, -1f, -1f, 3f))
    }
    private val colors = HashMap<String, Array<FloatArray>>()

    private fun hex(s: String) = floatArrayOf(s.substring(1, 3).toInt(16) / 255f, s.substring(3, 5).toInt(16) / 255f, s.substring(5, 7).toInt(16) / 255f)

    private fun zoneColors(z: Zone): Array<FloatArray> = colors.getOrPut(z.id) {
        val s0 = hex(z.sky0); val s1 = hex(z.sky1)
        val ring = when (z.id) { "bahia" -> floatArrayOf(120f, 200f, 255f); "arrecife" -> floatArrayOf(255f, 160f, 140f); "helado" -> floatArrayOf(200f, 235f, 255f); "volcan" -> floatArrayOf(255f, 170f, 90f); else -> floatArrayOf(170f, 140f, 255f) }
        arrayOf(
            FloatArray(3) { i -> minOf(1f, s1[i] * 1.3f + s0[i] * 0.3f) },   // profundo
            FloatArray(3) { i -> minOf(1f, s0[i] * 1.25f + 0.02f) },         // poco profundo
            FloatArray(3) { i -> ring[i] / 255f * 0.8f },                    // tinte
        )
    }

    /** Dibuja el mar en el framebuffer activo. w, h = tamaño del destino en píxeles; cx, cy, s = cámara en píxeles de pantalla. */
    fun render(w: Int, h: Int, res: Float, z: Zone, t: Float, cx: Float, cy: Float, s: Float, lamp: Float, lampOn: Float, flash: Float, beam: FloatArray = floatArrayOf(1f, 236f / 255f, 160f / 255f), scroll: Float = 0f, shipMode: Float = 0f) {
        Gdx.gl.glDisable(GL20.GL_BLEND)
        shader.bind()
        shader.setUniformf("uRes", w.toFloat(), h.toFloat())
        shader.setUniformf("uT", t % 1000f)
        shader.setUniformf("uC", cx * res, cy * res)
        shader.setUniformf("uS", s * res)
        val c = zoneColors(z)
        shader.setUniformf("uDeep", c[0][0], c[0][1], c[0][2])
        shader.setUniformf("uShal", c[1][0], c[1][1], c[1][2])
        shader.setUniformf("uTint", c[2][0], c[2][1], c[2][2])
        shader.setUniformf("uLamp", lamp)
        shader.setUniformf("uLampOn", lampOn)
        shader.setUniformf("uFlash", flash)
        shader.setUniformf("uIce", if (z.mech == Mech.ICE) 1f else 0f)
        shader.setUniformf("uLava", if (z.mech == Mech.LAVA) 1f else 0f)
        shader.setUniformf("uBeam", beam[0], beam[1] * 0.95f, beam[2] * 0.85f)
        shader.setUniformf("uQ", 2f)
        shader.setUniformf("uScroll", scroll % 10000f)
        shader.setUniformf("uShipMode", shipMode)
        mesh.render(shader, GL20.GL_TRIANGLES, 0, 3)
        Gdx.gl.glEnable(GL20.GL_BLEND)
    }

    override fun dispose() { shader.dispose(); mesh.dispose() }
}
