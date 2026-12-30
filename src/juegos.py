# Una página de texto por minijuego (en español): dirección propia para que Google pueda enseñarlas. Reglas + ejemplo + consejo + botón de jugar.
# id: (archivo, título para Google, frase de entrada, ejemplo, consejo, relacionados)
G={
"conexion":("juego-conexion-dos-clubes","Conexión: ¿qué futbolista jugó en los dos clubes?","Dos clubes y una pregunta: ¿quién vistió las dos camisetas?","Salen el Barcelona y el Real Madrid. Valdrían Luís Figo, Ronaldo Nazário o Samuel Eto’o, entre otros.","Empieza por los fichajes polémicos entre rivales, que son los que más se recuerdan. Si no sale nadie, piensa en cedidos y en jugadores que pasaron por uno de los dos clubes de muy jóvenes.",["compatriota","trayectoria","companeros"]),
"compatriota":("juego-compatriota","Compatriota: mismo país, mismos clubes","Una vuelta de tuerca a Conexión: además de los dos clubes, tiene que coincidir el país.","Sale Carlos Tévez con Boca Juniors y la Juventus. Una respuesta buena es Leandro Paredes, también argentino.","Recorre la selección de ese país por generaciones y quédate con los que jugaron en la liga de los dos clubes. Es más rápido que repasar plantillas enteras.",["conexion","companeros","cuadricula"]),
"mote":("adivina-el-apodo-del-futbolista","El mote: adivina el futbolista por su apodo","¿De quién es ese apodo? Hay motes de futbolistas, de clubes y de selecciones.","Si sale «El Niño», la respuesta es Fernando Torres. Si sale «La Pulga», Leo Messi.","Fíjate primero en qué te preguntan, porque puede ser un equipo entero. En los clubes, el apodo suele venir de los colores, de un animal o del oficio típico de la ciudad.",["oculto","pistas","colores"]),
"trayectoria":("adivina-el-futbolista-por-su-carrera","Adivina el futbolista por su carrera","Solo ves los clubes, en orden. Ni foto, ni país, ni años.","Sporting de Portugal, Manchester United, Real Madrid, Juventus… Es Cristiano Ronaldo.","Mira el primer club: casi siempre delata el país. Después busca el salto raro, ese traspaso que solo hizo un jugador.",["pistas","oculto","comparador"]),
"companeros":("juego-companeros-de-equipo","Compañeros: ¿quién jugó con los dos?","Dos futbolistas y un nexo: alguien que compartió vestuario con ambos.","Salen Luis Suárez y Kylian Mbappé. Un nexo claro es Neymar: jugó con uno en el Barcelona y con el otro en el PSG.","No te olvides de las selecciones: dos rivales de club han podido ser compañeros de la misma persona en un Mundial. Los veteranos que cambiaron mucho de equipo son un comodín.",["conexion","compatriota","trayectoria"]),
"cuadricula":("cuadricula-de-futbol-3x3","Cuadrícula de fútbol 3x3: clubes y países","Nueve casillas, nueve futbolistas y ni un nombre repetido.","En el cruce de Real Madrid y Francia valen Zidane, Benzema o Varane.","Deja para el final las casillas fáciles y no gastes en ellas a los jugadores que han estado en muchos clubes: te harán falta en los cruces difíciles.",["conexion","top5","reto-1000"]),
"top5":("top-5-de-futbol","Top 5 de fútbol: completa el ranking","Un ranking de fútbol con los cinco huecos vacíos. ¿Quiénes son?","En los máximos goleadores de la historia de la Liga, los dos primeros son Messi y Cristiano. Los otros tres ya son cosa tuya.","Antes de escribir, piensa si el ranking es histórico o de una época. En los históricos casi siempre se cuela alguien de hace décadas.",["minigol","mm","exacto"]),
"oculto":("jugador-oculto","Jugador oculto: adivina el nombre del futbolista","Su nombre está tapado y se destapa letra a letra. Cuanto antes lo digas, mejor.","Ves «_ N I _ S T _». Es Iniesta.","Cuenta las letras y fíjate en si hay nombre y apellido. Las terminaciones dan muchas pistas: «-ić» apunta a los Balcanes, «-inho» a Brasil o Portugal y «-sson» a los países nórdicos.",["pistas","trayectoria","mote"]),
"pistas":("adivina-el-futbolista-por-pistas","Adivina el futbolista por pistas","Seis pistas, de la más difícil a la más clara. ¿Con cuántas lo sacas?","«Fue campeón del mundo en 2010, solo jugó en un club europeo y acabó en Catar». Es Xavi Hernández.","No quemes un intento por probar, porque cada fallo trae otra pista pero te resta mérito. Si ya lo sacas siempre a la primera, pásate al modo experto.",["oculto","trayectoria","comparador"]),
"impostor":("juego-del-impostor-de-futbol","Impostor de fútbol: ¿quién no encaja?","Seis futbolistas. Cinco comparten algo y uno se ha colado.","Kaká, Owen, Modrić, Nedvěd, Cannavaro y Henry. El impostor es Henry: es el único que no ganó el Balón de Oro.","Busca primero lo que une a tres de ellos y comprueba si vale para los demás. Muchas veces es un club de paso que casi nadie recuerda.",["mote","colores","mm"]),
"colores":("adivina-el-equipo-por-sus-colores","Adivina el equipo de fútbol por sus colores","Uno o dos colores en pantalla. ¿Qué equipo viste así?","Con rojo y blanco valen el Atlético de Madrid, el Athletic Club o el Sevilla.","Si la combinación es rara, cambia de liga: lo que en España no existe puede ser de lo más normal en Alemania o en Portugal.",["mote","impostor","conexion"]),
"comparador":("adivina-el-futbolista-secreto","Adivina el futbolista secreto comparando datos","Hay un jugador secreto. Con cada nombre que pruebas ves en qué se parecen.","Pruebas con un delantero francés de la Premier y ves en verde el país y en rojo la liga: buscas a un francés que juega en otra liga.","Gasta los primeros intentos en jugadores muy distintos entre sí. Descartar países y ligas enteras vale más que acertar por suerte.",["pistas","trayectoria","oculto"]),
"mm":("mayor-o-menor-futbol","Mayor o menor de fútbol: ¿quién tiene más?","Dos jugadores y una estadística. ¿El primero tiene más o menos que el otro?","¿Benzema tiene más o menos Champions que Messi, que ganó 4? Más: tiene 5.","No te fíes de la fama. Los defensas de equipos campeones suelen tener más títulos que muchas estrellas, y los delanteros veteranos más goles de los que crees.",["cartas","top5","exacto"]),
"cartas":("versus-cartas-de-futbol","Versus: duelo de cartas de fútbol","Cinco futbolistas en la mano, cinco temas y una decisión en cada ronda.","Si el tema es «goles», un delantero gana casi seguro. Guarda al central con diez títulos para cuando toque «títulos».","Antes de jugar la primera carta, mira los cinco temas y reparte. Perder una ronda a propósito con tu peor carta puede darte el duelo.",["mm","top5","qdm"]),
"letra":("futbolistas-por-letra","Futbolistas por letra: di uno que empiece por…","Sale una letra y toca decir futbolistas que empiecen por ella, por turnos.","Con la Z sirven Zidane, Zanetti o Zlatan Ibrahimović.","Vale el nombre y vale el apellido por el que se le conoce, así que cada jugador te sirve para dos letras. Guarda los fáciles para cuando quede poco tiempo.",["pingpong","mina","qdm"]),
"pingpong":("ping-pong-de-futbolistas","Ping Pong de futbolistas: por turnos y sin repetir","Un equipo histórico o una lista, y treinta segundos por turno.","Con la España campeona del mundo de 2010: Casillas, tú dices Xavi, el otro Iniesta… hasta que alguien se quede en blanco.","Di primero a los suplentes que recuerdes. Las estrellas las sabe todo el mundo y se acaban enseguida.",["mina","letra","qdm"]),
"mina":("mina-juego-de-futbol","Mina: el juego de fútbol con nombres prohibidos","Como el Ping Pong, pero algunos nombres correctos explotan.","El tema son jugadores de un club y las minas, los que además pasaron por otro. Dices a uno que estuvo en los dos… y ¡boom!","Lee bien la pista de las minas antes de empezar. Los jugadores de un solo club son tu refugio.",["pingpong","letra","qdm"]),
"qdm":("quien-da-mas-futbol","¿Quién da más? ¿Cuántos futbolistas eres capaz de decir?","Un tema y treinta segundos. ¿Cuántos eres capaz de decir?","Tema: selecciones campeonas del mundo. Tú dices cinco, tu amigo sube a siete… y ahora le toca demostrarlo.","Puja solo por lo que ya tienes en la cabeza. En treinta segundos con presión salen menos nombres de los que piensas.",["pingpong","letra","cartas"]),
"exacto":("goles-exactos","Goles exactos: suma goles hasta clavar la cifra","Una cifra de goles y tu memoria. Hay que llegar justo, sin pasarse.","Te piden una cifra alta: empieza por un gran goleador y afina después con centrocampistas y defensas.","Con delanteros te acercas y con defensas ajustas. Si te queda un resto pequeño, piensa en laterales con muchos partidos y pocos goles.",["reto-1000","top5","mm"]),
"reto-1000":("reto-1000-goles","Reto 1000 goles: coloca a tus futbolistas","Doce casillas, doce jugadores y un objetivo: sumar de 1000 a 4000 goles.","Te sale un goleador que brilló en la Premier y también en la Champions. ¿En qué casilla suma más?","No coloques al primero donde más marcó sin pensar. Reserva las casillas de selección y Champions, que son las que menos jugadores llenan bien.",["exacto","cuadricula","top5"]),
"minigol":("minigol-de-rankings","Minigol: acierta el puesto del ranking","Un ranking y un puesto. Cuanto más cerca caigas, menos golpes sumas.","¿Qué selección es la tercera con más goles en los Mundiales? Si dices la quinta, sumas dos.","Si dudas entre dos, elige la que creas más cercana al centro del ranking: fallar por poco siempre es mejor que fallar por mucho.",["top5","mm","exacto"]),
}
# Páginas que no son un minijuego: (archivo, enlace, botón, título, entrada, [(apartado, texto)…])
X=[
("quiz-de-futbol","#diario","Jugar el quiz de hoy","Quiz de fútbol: preguntas y trivial gratis online","Un quiz de fútbol distinto cada día, y más de veinte formas de poner a prueba lo que sabes.",[
 ("Un trivial de fútbol sin preguntas de siempre","Aquí no eliges entre A, B, C y D. Adivinas a un jugador por los clubes de su carrera, buscas al que se ha colado en una lista o dices quién jugó en dos equipos. Hay preguntas fáciles y otras para sudar."),
 ("Prueba con esta","¿Quién ha ganado más Champions, Messi o Benzema? Benzema: cinco, por cuatro de Messi."),
 ("Y con esta otra","Kaká, Owen, Modrić, Nedvěd, Cannavaro y Henry. ¿Cuál de los seis no ganó el Balón de Oro? Henry."),
 ("Una más difícil","¿Qué futbolista pasó por el Sporting de Portugal, el Barcelona, el Real Madrid y el Inter? Luís Figo."),
 ("Solo o con amigos","Puedes jugar por tu cuenta, crear una sala online para que cada uno juegue desde su móvil o pasaros un solo teléfono. No hay que registrarse.")]),
("reto-diario-de-futbol","#diario","Jugar el reto de hoy","Reto diario de fútbol: cinco minijuegos nuevos cada día","Cinco preguntas de fútbol distintas cada día, las mismas para todo el mundo y con un solo intento.",[
 ("Cómo funciona","A medianoche, hora de Madrid, cambia el reto. Son cinco minijuegos elegidos entre los de la web: un día te toca adivinar a un jugador por su carrera y al siguiente completar un Top 5 o encontrar al impostor."),
 ("La racha","Con tres aciertos o más, tu racha sube un día. Si aciertas los cinco has hecho un Formidable. Al terminar puedes compartir el resultado con tus amigos sin destripar las respuestas."),
 ("¿Te perdiste alguno?","Los retos anteriores se quedan guardados y puedes jugarlos cuando quieras. Sirven para entrenar o para ponerte al día.")]),
("juegos-de-futbol-con-amigos","#online","Crear una sala","Juegos de fútbol para jugar con amigos online","Partidas de preguntas y retos de fútbol con tus amigos, cada uno en su móvil y sin registrarse.",[
 ("Online","Una persona crea la sala y manda el enlace o el código por WhatsApp. Elegís los juegos y las rondas y empieza la partida, con chat y reacciones."),
 ("En el mismo móvil","Si estáis juntos, también se puede jugar con un solo teléfono: por turnos o a ver quién lo dice antes en voz alta. Ideal para la previa de un partido."),
 ("Qué juegos van mejor","Para picarse, Ping Pong, Mina y ¿Quién da más? Para grupos con niveles distintos, Mayor o menor e Impostor, porque siempre hay algo que elegir.")]),
]
CSS="""<style>.jp .go{display:flex;align-items:center;justify-content:center;min-height:58px;margin:22px 0 8px;border-radius:18px;background:var(--ink);color:var(--bg)!important;font:400 24px/1 var(--hf);text-transform:uppercase;text-decoration:none}.jp .in{font-size:19px;font-weight:600}.jp .ej{background:var(--card);border-radius:18px;padding:16px 18px}.jp .ej p{margin:0}.jp h1{font-size:clamp(36px,10vw,60px)!important}.jp ul{padding-left:20px;margin:0}.jp li{margin:0 0 8px}</style>"""
def build(OUT,WEB,csp,ver,CSS0,ES):
    import html as H, json
    e=H.escape; R={i:(t,d) for i,t,d in ES["games"]}; assert set(R)==set(G),set(R)^set(G)
    files=[]
    def pag(f,tit,desc,cuerpo,href,btn,rel):
        ld=json.dumps({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Formidable.fut","item":WEB+"/"},{"@type":"ListItem","position":2,"name":"Minijuegos","item":WEB+"/como-se-juega.html"},{"@type":"ListItem","position":3,"name":tit}]},ensure_ascii=False)
        links=''.join(f'<li><a href="{x}.html">{e(t)}</a></li>' for x,t in rel)
        open(f'{OUT}/{f}.html','w',encoding='utf8').write(f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(tit)} · Formidable.fut</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{WEB}/{f}.html">
<meta property="og:title" content="{e(tit)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{WEB}/{f}.html"><meta property="og:image" content="{WEB}/portada.jpg">
<link rel="icon" href="favicon.ico">
<script type="application/ld+json">{ld}</script>
<script src="theme.js{ver["theme.js"]}"></script>
<link rel="stylesheet" href="style.css{ver["style.css"]}">
{CSS0}{CSS}
</head>
<body>
<main class="ay jp"><div class="nv"><a href="./">← Formidable</a><a href="como-se-juega.html">Todos los minijuegos</a></div>
<h1>{e(tit)}</h1>{cuerpo}
<a class="go" href="./{href}">{e(btn)}</a><p style="text-align:center;color:var(--mute);font-size:14px">Gratis, sin registro y sin descargar nada</p>
<h2>Sigue jugando</h2><ul>{links}</ul>
<footer><a href="aviso-legal.html">Aviso legal</a> · <a href="privacidad.html">Privacidad</a> · <a href="cookies.html">Cookies</a> · © Formidable.fut · El juego original</footer></main>
</body>
</html>
'''); files.append(f+'.html')
    ext=[(x[0],x[3]) for x in X]
    for i,(f,tit,ent,ej,con,rel) in G.items():
        n,d=R[i]
        pag(f,tit,ent+' '+'Minijuego de fútbol gratis: juega sin registrarte.',f'<p class="in">{e(ent)}</p><h2>Cómo se juega</h2><p>{e(d)}</p><h2>Un ejemplo</h2><div class="ej"><p>{e(ej)}</p></div><h2>Un consejo</h2><p>{e(con)}</p>','#'+i,'Jugar a '+n if not n.startswith('¿') else 'Jugar',[(G[r][0],G[r][1]) for r in rel]+ext)
    for f,h,b,tit,ent,ps in X:
        pag(f,tit,ent,f'<p class="in">{e(ent)}</p>'+''.join(f'<h2>{e(a)}</h2><p>{e(p)}</p>' for a,p in ps),h,b,[x for x in ext if x[0]!=f]+[(G[r][0],G[r][1]) for r in ("conexion","trayectoria","impostor","pistas")])
    return files
