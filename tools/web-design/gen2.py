import sys; sys.path.insert(0,'.')
from map import U
F="font-family:'Lilita One',Nunito,sans-serif;font-weight:400"
INK='#eaf6f4';MUT='#a7c6c7'
def im(n,st): return f'<img src="{U[n]}" alt="" style="{st}">'
def lab(t): return f'<span style="font-size:13px;color:{MUT};font-weight:700">{t}</span>'
def tile(n,st,l): return f'<div style="display:flex;flex-direction:column;align-items:center;gap:6px">{im(n,st)}{lab(l)}</div>'
def sect(t,inner): return f'<section style="display:flex;flex-direction:column;gap:16px"><h2 style="margin:0;{F};font-size:32px;color:{INK}">{t}</h2>{inner}</section>'
row=lambda x,gap=16:f'<div style="display:flex;flex-wrap:wrap;gap:{gap}px;align-items:flex-end">{x}</div>'
pal=[('#06151f','Noche (fondo)'),('#03080e','Abismo (pie)'),('#0d2834','Vidrio (tarjetas)'),('#2fe0c8','Turquesa (acento)'),('#22c9b3','Turquesa botón'),('#e5533d','Rojo faro'),('#eaf6f4','Espuma (texto)'),('#a7c6c7','Texto suave'),('#ffd27a','Luz del farol')]
pals=''.join(f'<div style="display:flex;flex-direction:column;gap:6px;width:120px"><div style="height:72px;border-radius:14px;background:{c};box-shadow:inset 0 0 0 1px rgba(255,255,255,.15)"></div><span style="font-weight:800;font-size:14px;color:{INK}">{c}</span>{lab(n)}</div>' for c,n in pal)
wc=[('bahia','#4fd6c4'),('arrecife','#ff7a5c'),('helado','#8fd8ff'),('volcan','#ffab3d'),('abismo','#b69bff')]
wcol=''.join(f'<div style="display:flex;align-items:center;gap:8px"><span style="width:26px;height:26px;border-radius:8px;background:{c}"></span><span style="font-weight:800;font-size:14px;color:{INK}">{n} {c}</span></div>' for n,c in wc)
typ=f'''<div style="display:flex;flex-wrap:wrap;gap:40px"><div style="display:flex;flex-direction:column;gap:6px"><span style="{F};font-size:56px;color:{INK};line-height:1">Lilita One</span>{lab('Títulos, botones y números · Google Fonts')}</div>
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-family:Nunito,sans-serif;font-weight:800;font-size:40px;color:{INK};line-height:1.1">Nunito 400 · 600 · 800</span>{lab('Texto y etiquetas · Google Fonts')}</div></div>'''
bosses=[('kraken','Kraken'),('cangrejo','Rey Cangrejo'),('serpiente','Serpiente de Hielo'),('titan','Titán de Magma'),('leviatan','Leviatán'),('capitan','Capitán pirata')]
bh=''.join(f'<div style="display:flex;flex-direction:column;gap:8px;padding:14px;border-radius:18px;background:rgba(13,40,52,.62)"><span style="{F};font-size:20px;color:{INK}">{t}</span><div style="display:flex;gap:8px">{tile("jefe-"+b+"-entrada","width:150px;height:150px;object-fit:contain","entrada")}{tile("jefe-"+b+"-apuro","width:150px;height:150px;object-fit:contain","apuro")}{tile("jefe-"+b+"-derrota","width:150px;height:150px;object-fit:contain","derrota")}</div></div>' for b,t in bosses)
worlds=''.join(f'<div style="display:flex;flex-direction:column;gap:6px">{im("fondo-"+w,"width:200px;height:300px;object-fit:cover;border-radius:16px")}{lab("fondo-"+w)}</div>' for w,_ in wc)
cre=['cangrejo','medusa','sardina','anguila','pez-globo','tortuga','ermitano','caballito','estrella','langosta','pez-leon','narval','foca','pez-igneo','tortuga-volcanica','rape','medusa-fantasma','pirata','abordador','capitan','megabarco']
cr=''.join(tile('enemigo-'+c,'width:130px;height:130px;border-radius:14px;object-fit:cover',c) for c in cre)
fa=['faro','faro-marino','faro-coral','faro-esmeralda','faro-granito','faro-aurora','faro-tormenta','faro-solar','faro-mercante','faro-arsenal','faro-nocturno','faro-abisal']
fr=''.join(tile(f,'height:150px;width:auto',f.replace('faro-','') if f!='faro' else 'clásico') for f in fa)
ic=['modo-endless','modo-aguante','modo-escolta','modo-travesia','modo-costa','modo-asedio','menu-pruebas','ic-mapa','ic-trofeo','menu-investigar','menu-arsenal','menu-coleccion','mercado','cofre-faro','ic-regalo','coral','boton-destello','boton-buque','boton-barril','boton-red']
icx=''.join(tile(i,'width:84px;height:84px;object-fit:contain',i) for i in ic)
caps=''.join(tile(c,'width:170px;height:340px;object-fit:cover;border-radius:18px',c) for c in ['captura-1-menu','captura-2-campana','captura-3-jefe','captura-4-travesia','captura-5-costa'])
brand=row(tile('logo','width:420px','logo (ES)')+tile('logo-en','width:300px','logo-en (EN)')+tile('icono','width:120px;border-radius:26px','ícono app')+tile('faro-isla','width:260px','faro-isla')+tile('hero','width:170px;height:300px;object-fit:cover;border-radius:16px','hero (fondo portada)'),28)
html=f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Recursos de marca</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@400;700;800&display=swap" rel="stylesheet">
<style>
body{{margin:0}}
a{{color:#2fe0c8}}a:hover{{color:#8ff7e8}}
</style>
</helmet>
<div style="width:1600px;box-sizing:border-box;padding:64px;display:flex;flex-direction:column;gap:56px;background:#06151f;font-family:Nunito,sans-serif;color:{INK}">
<header style="display:flex;flex-direction:column;gap:10px"><h1 style="margin:0;{F};font-size:64px;line-height:1">Faro en la Tormenta · recursos</h1><p style="margin:0;color:{MUT};font-size:18px;max-width:80ch">Todo lo que usa la página: marca, colores, letras y el arte del juego. Cada pieza ya está subida a este lienzo; arrástrala o cópiala a la página.</p></header>
{sect('Marca',brand)}
{sect('Colores',row(pals)+row(wcol,22))}
{sect('Tipografía',typ)}
{sect('Jefes (recortados, 3 momentos)',f'<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px">{bh}</div>')}
{sect('Fondos de los mundos',row(worlds))}
{sect('Criaturas (21)',row(cr,14))}
{sect('Faros (12)',row(fr,20))}
{sect('Íconos de modos, menú y herramientas',row(icx,14))}
{sect('Capturas del juego',row(caps,20))}
{sect('Bandos',row(tile('carta-mercader','width:240px;border-radius:16px','Liga de Mercaderes')+tile('carta-pirata','width:240px;border-radius:16px','Hermandad Pirata'),24))}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1600,"height":4400}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
open('project/Recursos.dc.html','w').write(html)
import json
c=json.load(open('project/canvas.json'))
c['boards']['Recursos.dc.html']={"x":1520,"y":0,"w":1600,"h":4400,"title":"Recursos de marca y arte"}
c['order'].append('Recursos.dc.html')
json.dump(c,open('project/canvas.json','w'),ensure_ascii=False,indent=1)
print(len(html))
