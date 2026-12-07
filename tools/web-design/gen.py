import json, sys
sys.path.insert(0,'/tmp/dz')
from map import U
A='#2fe0c8'; RED='#e5533d'; INK='#eaf6f4'; MUT='#a7c6c7'
def img(n,style,alt=''):
    return f'<img src="{U[n]}" alt="{alt}" style="{style}">'
H = '<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<title>{t}</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n'
helmet = f'''<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@400;600;800&display=swap" rel="stylesheet">
<style>
body{{margin:0;background:#03080e}}
a{{color:{A}}}a:hover{{color:#8ff7e8}}
.hblur{{background:url({U['hero']}) center 30%/cover}}
.w-bahia{{background:url({U['fondo-bahia']}) center/cover}}
.w-arrecife{{background:url({U['fondo-arrecife']}) center/cover}}
.w-helado{{background:url({U['fondo-helado']}) center/cover}}
.w-volcan{{background:url({U['fondo-volcan']}) center/cover}}
.w-abismo{{background:url({U['fondo-abismo']}) center/cover}}
.beam{{position:absolute;left:0;top:0;width:150vmax;height:40vmax;margin-top:-20vmax;transform-origin:0 50%;background:conic-gradient(from 90deg at 0 50%,transparent 70deg,rgba(255,240,190,.45) 90deg,transparent 110deg);-webkit-mask:linear-gradient(90deg,#000,transparent 70%);mask:linear-gradient(90deg,#000,transparent 70%);mix-blend-mode:screen;animation:sweep 9s linear infinite}}
@keyframes sweep{{0%{{transform:rotate(0) scaleY(.35)}}25%{{transform:rotate(90deg) scaleY(1)}}50%{{transform:rotate(180deg) scaleY(.35)}}75%{{transform:rotate(270deg) scaleY(1)}}100%{{transform:rotate(360deg) scaleY(.35)}}}}

.bigm{{grid-column:span 2}}
@media(max-width:640px){{.bigm{{grid-column:auto}}}}
@keyframes bob{{50%{{transform:translateY(-12px)}}}}
@media (prefers-reduced-motion:reduce){{*{{animation:none!important}}}}
</style>
</helmet>
'''
F = "font-family:'Lilita One',Nunito,sans-serif;font-weight:400"
B = "font-family:Nunito,system-ui,sans-serif"
def h2(t): return f'<h2 style="{F};margin:0;font-size:clamp(34px,4.2vw,54px);line-height:1.05;color:{INK}">{t}</h2>'
def lede(t,mw=60): return f'<p style="margin:0;color:{MUT};font-size:18px;line-height:1.6;max-width:{mw}ch">{t}</p>'
card = f"background:rgba(13,40,52,.62);border:1px solid rgba(120,230,220,.18);border-radius:22px"
sec = "padding:96px max(5vw,20px);box-sizing:border-box"
wrap = "max-width:1240px;margin:0 auto;display:flex;flex-direction:column;gap:20px"
btn = f"display:inline-flex;align-items:center;min-height:52px;padding:0 26px;border-radius:16px;{F};font-size:22px;text-decoration:none;color:#05302c;background:linear-gradient(180deg,#6ff6e2,#22c9b3);box-shadow:0 5px 0 #0f7f72"
btn2 = f"display:inline-flex;align-items:center;min-height:52px;padding:0 26px;border-radius:16px;{F};font-size:22px;text-decoration:none;color:{INK};background:rgba(10,36,48,.8);box-shadow:0 5px 0 #04121a,inset 0 0 0 2px rgba(120,230,220,.25)"

o=[]
# NAV
o.append(f'''<div style="{B};color:{INK};background:linear-gradient(180deg,#06151f 0,#08202b 30%,#071a24 55%,#050f18 80%,#03080e 100%);overflow:hidden">
<nav style="position:absolute;top:0;left:0;right:0;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;padding:14px max(4vw,16px)">
<a href="#top" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:{INK};{F};font-size:21px;margin-right:auto">{img('icono','width:40px;height:40px;border-radius:10px')}Faro en la Tormenta</a>
<a href="#juego" style="color:{INK};text-decoration:none;font-weight:800;font-size:15px;padding:10px 8px">El juego</a>
<a href="#mundos" style="color:{INK};text-decoration:none;font-weight:800;font-size:15px;padding:10px 8px">Mundos</a>
<a href="#modos" style="color:{INK};text-decoration:none;font-weight:800;font-size:15px;padding:10px 8px">Modos</a>
<a href="#bestiario" style="color:{INK};text-decoration:none;font-weight:800;font-size:15px;padding:10px 8px">Bestiario</a>
<a href="#comunidad" style="color:{INK};text-decoration:none;font-weight:800;font-size:15px;padding:10px 8px">Comunidad</a>
<a href="#beta" style="{btn};min-height:44px;font-size:17px;padding:0 18px">Beta</a>
</nav>''')
# HERO
o.append(f'''<header id="top" style="position:relative;height:clamp(680px,100vh,960px);overflow:hidden;isolation:isolate">
<div class="hblur" style="position:absolute;inset:-60px;filter:blur(34px) brightness(.5) saturate(1.2);z-index:-3"></div>
<div style="position:absolute;left:50%;top:0;height:100%;aspect-ratio:9/16;transform:translateX(-50%);z-index:-2;-webkit-mask:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)">
{img('hero','width:100%;height:100%;object-fit:cover;object-position:center 0')}
<div style="position:absolute;left:28%;top:20.5%;width:0;height:0"><div class="beam"></div><div style="position:absolute;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;background:radial-gradient(#fff6d8,rgba(255,220,140,.6) 28%,transparent 70%)"></div></div>
</div>
{img('jefe-kraken-entrada','position:absolute;z-index:-1;width:min(34vw,520px);right:calc(50% + 22vh);bottom:-3%;filter:drop-shadow(0 20px 40px rgba(0,0,0,.6));animation:bob 7s ease-in-out infinite')}
{img('jefe-leviatan-entrada','position:absolute;z-index:-1;width:min(31vw,480px);left:calc(50% + 22vh);bottom:4%;filter:drop-shadow(0 20px 40px rgba(0,0,0,.6));animation:bob 8s ease-in-out -3s infinite')}
{img('jefe-serpiente-entrada','position:absolute;z-index:-1;width:min(17vw,250px);left:calc(50% + 28vh);top:12%;opacity:.85;filter:brightness(.8);animation:bob 6s ease-in-out -1s infinite')}
<div style="position:absolute;left:0;right:0;bottom:0;height:48%;background:linear-gradient(transparent,rgba(3,12,18,.85) 60%);z-index:-1"></div>
<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:84px 16px 56px;box-sizing:border-box;text-align:center">
<h1 style="margin:0;width:min(88vw,560px)">{img('logo','width:100%;filter:drop-shadow(0 6px 18px rgba(0,0,0,.7))','Faro en la Tormenta')}</h1>
<div style="display:flex;flex-direction:column;align-items:center;gap:18px;max-width:580px">
<p style="margin:0;{F};font-size:30px;line-height:1.15;text-shadow:0 3px 14px #000">El mar se levanta. Eres el último farero.</p>
<p style="margin:0;color:#cfe7e6;font-size:17px;line-height:1.55;text-shadow:0 2px 10px #000">Aguanta oleada tras oleada a las criaturas del fondo, mejora tu faro y enfrenta a cinco jefes colosales.</p>
<div style="display:flex;flex-wrap:wrap;gap:14px;justify-content:center"><a href="#beta" style="{btn}">Entrar a la beta</a><a href="#juego" style="{btn2}">Ver el juego</a></div>
<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;font-weight:800;font-size:14px"><span style="padding:6px 12px;border-radius:99px;background:rgba(4,20,28,.75);border:1px solid rgba(120,230,220,.2)">Android · Gratis</span><span style="padding:6px 12px;border-radius:99px;background:rgba(4,20,28,.75);border:1px solid rgba(120,230,220,.2)">Español · English</span><span style="padding:6px 12px;border-radius:99px;background:rgba(4,20,28,.75);border:1px solid rgba(120,230,220,.2)">Arte original</span></div>
</div></div>
</header>''')
# JUEGO
feats=[('boton-destello','Luz, torretas y toques','Arpones, anclas y redes defienden la roca. Toca el mar para golpear justo donde duele.'),
('menu-investigar','Mejoras en cada partida','Gasta perlas en plena batalla en 26 mejoras y elige bendiciones que cambian tu forma de jugar.'),
('coral','Progreso que se queda','El coral paga la investigación permanente. Tu farero sube de nivel, colecciona faros y arma su arsenal.')]
fh=''.join(f'<div style="display:grid;grid-template-columns:64px minmax(0,1fr);gap:16px;align-items:center;padding:14px 16px;{card}">{img(a,"width:64px;height:64px;object-fit:contain")}<div><p style="margin:0;{F};font-size:20px">{b}</p><p style="margin:2px 0 0;color:{MUT};font-size:15.5px;line-height:1.5">{c}</p></div></div>' for a,b,c in feats)
ph=lambda n,t: f'<div style="width:clamp(160px,17vw,230px);aspect-ratio:1/2;border-radius:30px;padding:8px;box-sizing:border-box;background:linear-gradient(160deg,#25424e,#0a1820);box-shadow:0 30px 60px rgba(0,0,0,.6);transform:{t}">{img(n,"width:100%;height:100%;object-fit:cover;border-radius:23px;display:block")}</div>'
o.append(f'''<section id="juego" style="{sec}"><div style="max-width:1240px;margin:0 auto;display:flex;flex-wrap:wrap;gap:56px;align-items:center">
<div style="flex:1 1 440px;display:flex;flex-direction:column;gap:18px">{h2('Un faro contra todo el mar')}{lede('Cada noche las criaturas del fondo vienen por la luz. Tu haz dispara solo; tú decides a quién apunta, qué mejorar y cuándo soltar el Destello. Partidas cortas, decisiones profundas.')}<div style="display:flex;flex-direction:column;gap:12px;margin-top:8px">{fh}</div></div>
<div style="flex:1 1 440px;display:flex;justify-content:center;align-items:center;min-height:520px">{ph('captura-2-campana','rotate(-10deg) translateX(30px)')}<div style="z-index:2;margin:0 -24px">{ph('captura-1-menu','scale(1.08)')}</div>{ph('captura-3-jefe','rotate(10deg) translateX(-30px)')}</div>
</div></section>''')
# MUNDOS
W=[('bahia','kraken','#4fd6c4','Mundo 1','Bahía Tranquila','Donde empieza todo: cangrejos, medusas y anguilas bajo la tormenta.','Jefe: el Kraken'),
('arrecife','cangrejo','#ff7a5c','Mundo 2','Arrecife Rojo','Langostas acorazadas y peces león venenosos entre el coral.','Jefe: el Rey Cangrejo'),
('helado','serpiente','#8fd8ff','Mundo 3','Mar Helado','La escarcha congela tu faro. Narvales que embisten y focas que bucean.','Jefe: la Serpiente de Hielo'),
('volcan','titan','#ffab3d','Mundo 4','Volcán Submarino','Erupciones que dañan a todos, peces ígneos y tortugas de lava.','Jefe: el Titán de Magma'),
('abismo','leviatan','#b69bff','Mundo 5','El Abismo','Solo ves lo que alumbra tu faro. Rapes y medusas fantasma.','Jefe: el Leviatán')]
wc=''.join(f'''<article class="w-{w}" style="position:relative;flex:1 1 210px;min-height:400px;border-radius:24px;display:flex;flex-direction:column;justify-content:flex-end;padding:20px;box-sizing:border-box;box-shadow:0 22px 50px rgba(0,0,0,.5),inset 0 0 0 2px rgba(255,255,255,.1);margin-top:100px">
<div style="position:absolute;inset:0;border-radius:24px;background:linear-gradient(180deg,transparent 30%,rgba(3,10,16,.94) 80%)"></div>
{img('jefe-'+b+'-entrada','position:absolute;left:2%;top:-30%;width:96%;filter:drop-shadow(0 16px 26px rgba(0,0,0,.65))')}
<div style="position:relative;display:flex;flex-direction:column;gap:6px"><span style="font-weight:800;font-size:14px;color:{c}">{n} · 10 niveles</span><h3 style="margin:0;{F};font-size:26px">{t}</h3><p style="margin:0;color:#d4e6e6;font-size:14.5px;line-height:1.45">{d}</p><span style="align-self:flex-start;margin-top:4px;padding:4px 11px;border-radius:99px;border:1px solid {c};font-weight:800;font-size:13px">{j}</span></div></article>''' for w,b,c,n,t,d,j in W)
o.append(f'''<section id="mundos" style="{sec}"><div style="{wrap}">{h2('Cinco mares, cinco jefes')}{lede('50 niveles de campaña repartidos en cinco mundos. Cada mar trae sus propias criaturas y termina con un jefe épico que se rompe pieza a pieza.')}
<div style="display:flex;flex-wrap:wrap;gap:18px;margin-top:10px">{wc}</div></div></section>''')
# JEFES
BO=[('kraken','Kraken','Ocho tentáculos golpean tu defensa: el cuerpo es invulnerable hasta cortarlos todos. Expuesto, embiste.'),
('cangrejo','Rey Cangrejo','Dos pinzas que atrapan y aprietan. Cada 15 s se encierra en su coraza: solo los toques lo dañan.'),
('serpiente','Serpiente de Hielo','Sus anillos salen del mar y dan coletazos. Su aliento helado congela tus armas.'),
('titan','Titán de Magma','Seis placas de roca protegen su núcleo. Rompe las placas antes de que le vuelvan a salir.'),
('leviatan','Leviatán','Tres señuelos de luz atraen la mayoría de tus disparos. Se sumerge y muerde desde el principio.'),
('capitan','Capitán pirata','El jefe del Asedio: cuatro cañones de costado que romper. El de proa nunca se calla.')]
def phase(b,p,l):
    return f'<div style="flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:6px">{img("jefe-"+b+"-"+p,"width:100%;aspect-ratio:1;object-fit:contain")}<span style="font-size:12.5px;font-weight:800;color:{MUT}">{l}</span></div>'
bc=''.join(f'<article style="{card};padding:18px;display:flex;flex-direction:column;gap:10px"><div style="display:flex;gap:6px;align-items:flex-end">{phase(b,"entrada","Llega")}{phase(b,"apuro","En apuros")}{phase(b,"derrota","Vencido")}</div><h3 style="margin:0;{F};font-size:24px">{n}</h3><p style="margin:0;color:{MUT};font-size:15px;line-height:1.5">{d}</p></article>' for b,n,d in BO)
o.append(f'''<section id="jefes" style="{sec}"><div style="{wrap}">{h2('Jefes que se rompen a pedazos')}{lede('Los jefes épicos no son una barra de vida grande. Corta tentáculos, rompe pinzas y placas, ignora los señuelos… y solo entonces golpea el cuerpo.')}
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px;margin-top:10px">{bc}</div></div></section>''')
# MODOS
M=[('ic-mapa',None,'Campaña','50 niveles con estrellas, 5 mundos y un jefe al final de cada uno.','El corazón del juego'),
('modo-endless',None,'Infinito','El mar sin fin: récord por mundo, desafío diario y ranking semanal.','Forja fragmentos'),
('modo-travesia','captura-4-travesia','Travesía','Lleva tu barco hasta el faro y de vuelta. Esquiva al galeón pirata, elige rutas en las bifurcaciones, sube de nivel con cartas y arriesga la vuelta de tormenta.','Forja reliquias y madera para el Astillero'),
('modo-costa','captura-5-costa','Costa','Defiende la muralla con cañones, ballestas, morteros y luces. Cada arma evoluciona en dos ramas hasta su forma final.','Forja planos'),
('modo-aguante',None,'Aguante','Sin tienda y con pausas cortas: ¿cuántas oleadas resistes?','Forja cartas'),
('modo-escolta',None,'Escolta','Protege al barco de suministros mientras descarga perlas y vida.','Forja provisiones'),
('modo-asedio','jefe-capitan-entrada','Asedio pirata','Barcos que rodean el faro a cañonazos y un capitán que no se rinde.','Forja herramientas'),
('menu-pruebas',None,'Pruebas del faro','Retos con meta propia y un mini jefe. El premio: faros nuevos.','Gana faros'),
('ic-trofeo',None,'Desafío diario','El mismo mar para todos cada día, con su propio ranking.','Compite cada día')]
def mode(e,s,n,d,u):
    txt=f'<div style="display:flex;flex-direction:column;gap:6px;flex:1 1 0">{img(e,"width:80px;height:80px;object-fit:contain")}<h3 style="margin:4px 0 0;{F};font-size:24px">{n}</h3><p style="margin:0;color:{MUT};font-size:15px;line-height:1.5">{d}</p><span style="font-weight:800;font-size:13px;color:{A}">{u}</span></div>'
    if s:
        st='width:140px;aspect-ratio:1/2;object-fit:cover;border-radius:18px;box-shadow:0 14px 30px rgba(0,0,0,.5);transform:rotate(4deg)' if 'captura' in s else 'width:150px;object-fit:contain;filter:drop-shadow(0 12px 18px rgba(0,0,0,.6))'
        return f'<article class="bigm" style="{card};padding:22px;display:flex;gap:18px;align-items:center">{txt}{img(s,st)}</article>'
    return f'<article style="{card};padding:22px;display:flex">{txt}</article>'
o.append(f'''<section id="modos" style="{sec}"><div style="{wrap}">{h2('Una noche distinta cada vez')}{lede('Cada modo se abre al avanzar en la campaña, y cada uno es un taller: fabrica un tipo distinto de equipo para tu faro.')}
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px;margin-top:10px">{''.join(mode(*m) for m in M)}</div></div></section>''')
# BESTIARIO
WN={0:('Bahía','#4fd6c4'),1:('Arrecife','#ff7a5c'),2:('Helado','#8fd8ff'),3:('Volcán','#ffab3d'),4:('Abismo','#b69bff'),5:('Piratas','#e5533d')}
BE=[('cangrejo',0,'Cangrejo','El más común de la bahía. Su fuerza es la multitud.'),('medusa',0,'Medusa','Pequeña y rápida: llega antes que nadie a la luz.'),('sardina',0,'Sardina','Bancos de pececillos, los más veloces del mar.'),('anguila',0,'Anguila','Se carga y lanza una descarga en zigzag desde lejos.'),('pez-globo',0,'Pez globo','Se infla y estalla contra el faro. Húndelo antes.'),('tortuga',0,'Tortuga','Grande, tranquila y con muchísima vida.'),('ermitano',0,'Ermitaño','Una concha de hierro viejo que aguanta los golpes.'),('caballito',0,'Caballito de mar','Nunca pelea de cerca: cura a los demás.'),('estrella',0,'Estrella de mar','Al hundirse se parte en estrellas pequeñas.'),('langosta',1,'Langosta','Armadura de placas: la luz apenas la raya, los toques la parten.'),('pez-leon',1,'Pez león','Sus aletas envenenan al faro poco a poco.'),('narval',2,'Narval','Apunta un segundo y embiste. Tócalo mientras apunta.'),('foca',2,'Foca','Bucea entre los témpanos y no se le puede apuntar.'),('pez-igneo',3,'Pez ígneo','Escupe bolas de fuego en arco. Apágalas tocándolas.'),('tortuga-volcanica',3,'Tortuga volcánica','La más resistente. Al hundirse suelta cangrejos de lava.'),('rape',4,'Rape abisal','Su farolillo debilita tu luz: el faro dispara más lento.'),('medusa-fantasma',4,'Medusa fantasma','Brilla en la oscuridad. Solo la dañan toques y áreas.'),('pirata',5,'Barco pirata','Rodea el faro y dispara cañonazos en arco.'),('abordador',5,'Abordador','Bote ligero y rápido, con remeros listos para abordar.'),('capitan',5,'Capitán pirata','El jefe del Asedio, con cuatro cañones de costado.'),('megabarco',5,'Mega barco','Diez armas que hay que romper una a una frente a la muralla.')]
fil=''.join(f'<span style="min-height:40px;display:inline-flex;align-items:center;padding:0 16px;border-radius:99px;border:2px solid {c};font-weight:800;font-size:14px">{n}</span>' for n,c in WN.values())
bh=''.join(f'<article style="{card};padding:12px 12px 16px;display:flex;flex-direction:column;gap:4px">{img("enemigo-"+i,"width:100%;aspect-ratio:1;object-fit:cover;border-radius:14px")}<p style="margin:8px 0 0;{F};font-size:19px">{n}</p><span style="font-weight:800;font-size:13px;color:{WN[z][1]}">{WN[z][0]}</span><p style="margin:0;color:{MUT};font-size:14px;line-height:1.45">{d}</p></article>' for i,z,n,d in BE)
o.append(f'''<section id="bestiario" style="{sec}"><div style="{wrap}">{h2('El bestiario')}{lede('Cada criatura tiene un poder y una debilidad. Apréndelos: la anguila dispara desde lejos, la medusa fantasma solo siente los toques, el narval embiste en línea recta.')}
<div style="display:flex;flex-wrap:wrap;gap:8px">{fil}</div>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:16px">{bh}</div></div></section>''')
# ARSENAL
FA=['faro','faro-marino','faro-coral','faro-esmeralda','faro-granito','faro-aurora','faro-tormenta','faro-solar','faro-mercante','faro-arsenal','faro-nocturno','faro-abisal']
fr=''.join(img(f,'height:150px;width:auto;filter:drop-shadow(0 8px 10px rgba(0,0,0,.55))') for f in FA)
kit=[(['boton-buque','boton-barril','boton-red'],'Herramientas','Llama a un buque de guerra aliado, lanza barriles explosivos o redes. Dos botones junto al Destello.'),
(['menu-arsenal','cofre-faro'],'Reliquias y cartas','Reliquias pasivas, provisiones de un solo uso, planos y cartas de bendición. Los duplicados las suben de nivel; los fragmentos las forjan.'),
(['menu-coleccion','mercado'],'Bombillas y mercado','Las criaturas sueltan elementos. Fabrica bombillas que tiñen y potencian tu luz, o cambia en el mercado del puerto.')]
kh=''.join(f'<article style="{card};padding:20px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;gap:6px">{"".join(img(x,"width:58px;height:58px;object-fit:contain") for x in a)}</div><h3 style="margin:0;{F};font-size:24px">{t}</h3><p style="margin:0;color:{MUT};font-size:15px;line-height:1.5">{d}</p></article>' for a,t,d in kit)
o.append(f'''<section id="arsenal" style="{sec}"><div style="{wrap}">{h2('Colecciona faros, forja tu arsenal')}{lede('Doce faros, cada uno con su ventaja y su desventaja. Se ganan en las Pruebas del faro y con el nivel de tu farero.')}
<div style="{card};padding:30px 30px 0;overflow:hidden;background:radial-gradient(ellipse at 50% 100%,rgba(255,220,150,.14),transparent 60%),rgba(13,40,52,.62)"><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:6px;flex-wrap:wrap">{fr}</div><div style="height:18px;margin:0 -30px;background:linear-gradient(#4a3b2c,#2a2017)"></div></div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px">{kh}</div></div></section>''')
# COMUNIDAD
o.append(f'''<section id="comunidad" style="{sec}"><div style="{wrap}">{h2('Nunca hagas guardia solo')}{lede('Gremios, bandos, cacerías semanales y rankings. Se habla solo con frases y stickers: amable por diseño.')}
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:18px;margin-top:10px">
<article style="{card};padding:26px;display:flex;flex-direction:column;gap:10px;grid-row:span 2"><h3 style="margin:0;{F};font-size:28px">La Guerra de las Mareas</h3><p style="margin:0;color:{MUT};font-size:16px;line-height:1.55">Al nivel 8 de farero eliges bando: la Liga de Mercaderes o la Hermandad Pirata. Cada partida suma puntos de guerra; cada lunes un bando gana la semana.</p>
<div style="position:relative;display:flex;justify-content:center;align-items:center;padding:24px 0 6px">{img('carta-mercader','width:46%;border-radius:18px;box-shadow:0 20px 40px rgba(0,0,0,.6);transform:rotate(-8deg);margin-right:-4%','Liga de Mercaderes')}<span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;width:72px;height:72px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:{RED};{F};font-size:28px;box-shadow:0 0 0 6px rgba(229,83,61,.3)">VS</span>{img('carta-pirata','width:46%;border-radius:18px;box-shadow:0 20px 40px rgba(0,0,0,.6);transform:rotate(8deg);margin-left:-4%','Hermandad Pirata')}</div></article>
<article style="{card};padding:26px;display:flex;gap:16px;align-items:center"><div style="flex:1;display:flex;flex-direction:column;gap:8px"><h3 style="margin:0;{F};font-size:28px">Gremios</h3><p style="margin:0;color:{MUT};font-size:16px;line-height:1.55">Hasta 20 fareros, cofre semanal compartido, regalos diarios y 10 niveles de gremio con ventajas reales. Jura el Código del Farero para entrar.</p></div>{img('ic-regalo','width:130px')}</article>
<article style="{card};padding:26px;display:flex;gap:16px;align-items:center"><div style="flex:1;display:flex;flex-direction:column;gap:8px"><h3 style="margin:0;{F};font-size:28px">Cacería semanal</h3><p style="margin:0;color:{MUT};font-size:16px;line-height:1.55">Un jefe épico por semana, tres intentos al día y cuatro minutos de reloj. Compite entre cazadores y sube a tu gremio.</p></div>{img('jefe-cangrejo-entrada','width:150px')}</article>
</div></div></section>''')
# BETA
o.append(f'''<section id="beta" style="{sec}"><div style="max-width:1240px;margin:0 auto;display:flex;flex-wrap:wrap;gap:48px;align-items:center;padding:clamp(28px,5vw,60px);border-radius:34px;background:radial-gradient(ellipse at 22% 70%,rgba(255,215,140,.22),transparent 55%),linear-gradient(140deg,#0f3a47,#071c26);border:1px solid rgba(120,230,220,.2);box-sizing:border-box">
<div style="flex:1 1 320px;max-width:440px">{img('faro-isla','width:100%;filter:drop-shadow(0 26px 40px rgba(0,0,0,.6))')}</div>
<div style="flex:1 1 420px;display:flex;flex-direction:column;gap:16px">{h2('Enciende el faro con nosotros')}{lede('La beta cerrada para Android está por zarpar en Google Play. Buscamos a los primeros fareros para probar la campaña, los modos y la comunidad antes del lanzamiento.')}
<ol style="margin:6px 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px;color:#d6e8e7">
<li style="display:flex;gap:12px;align-items:center"><span style="flex:none;width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:{A};color:#05302c;{F};font-size:20px">1</span>Escríbenos con el correo de tu cuenta de Google.</li>
<li style="display:flex;gap:12px;align-items:center"><span style="flex:none;width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:{A};color:#05302c;{F};font-size:20px">2</span>Te sumamos a la lista de testers en Google Play.</li>
<li style="display:flex;gap:12px;align-items:center"><span style="flex:none;width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:{A};color:#05302c;{F};font-size:20px">3</span>Instálalo, juega y manda comentarios desde Ajustes.</li></ol>
<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center"><a href="mailto:seekergospel@gmail.com?subject=Beta%20Faro%20en%20la%20Tormenta" style="{btn}">Pedir acceso</a><span style="font-weight:800;font-size:18px">seekergospel@gmail.com</span></div></div></div></section>''')
# FOOTER
o.append(f'''<footer style="padding:48px max(5vw,20px);border-top:1px solid rgba(120,230,220,.18)"><div style="max-width:1240px;margin:0 auto;display:flex;flex-wrap:wrap;gap:20px 40px;align-items:center;justify-content:space-between">{img('logo','width:220px','Faro en la Tormenta')}
<nav style="display:flex;flex-wrap:wrap;gap:6px 22px"><a href="privacidad.html" style="color:{MUT};font-weight:800;text-decoration:none;padding:8px 0">Privacidad</a><a href="#beta" style="color:{MUT};font-weight:800;text-decoration:none;padding:8px 0">Beta</a><a href="mailto:seekergospel@gmail.com" style="color:{MUT};font-weight:800;text-decoration:none;padding:8px 0">Contacto</a></nav>
<p style="margin:0;width:100%;color:#7d9fa1;font-size:14px">© 2026 Victor · portarts.dev. Arte original del juego. Un juego de defensa por oleadas para Android.</p></div></footer>
</div>''')
body='\n'.join(o)
script='''</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":9800}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
'''
open('/tmp/dz/project/Main.dc.html','w').write(H.format(t='Faro en la Tormenta · Página')+helmet+body+'\n'+script)
print(len(H+helmet+body))
