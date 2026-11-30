#!/usr/bin/env python3
"""ES27 Fangio. Race template, cards noir. Regra: imagem = narração."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "engine"))
import aus_kit as A
from aus_kit import P, photo, stat, say, cta, title, ch

PHOTOS = {"fan": ["m_fangio"], "alfa": ["m_alfetta"], "w196": ["m_w196"], "m250": ["m_250f"], "d50": ["m_d50"],
          "chev": ["m_fangiochev"], "museo": ["m_museo"], "nurb": ["m_nurb"], "balc": ["m_balcarce"],
          "col": ["m_collins"], "era": ["m_f150s"]}
CLIPS = json.load(open(os.path.join(HERE, "clips.json")))
GENERIC = CLIPS.pop("_generic", [])
FALLBACK = {k: [] for k in PHOTOS}
FALLBACK.update({"fan": ["museo", "era", "w196", "m250", "d50", "alfa", "chev"], "nurb": ["m250", "era"], "balc": ["museo", "fan", "chev"], "col": ["d50"],
                 "era": ["fan", "museo", "w196", "m250", "d50", "alfa", "chev"], "chev": ["museo"], "museo": ["fan", "w196", "m250", "d50", "alfa", "chev"], "w196": ["fan"], "m250": ["fan", "w196", "d50"],
                 "alfa": ["fan"], "d50": ["fan"]})
RES = ["m_fangio/3", "m_w196/7", "m_250f/2", "m_alfetta/14"]
A.setup(sys.argv[1], os.path.join(HERE, "skip.json"), PHOTOS, CLIPS, GENERIC, FALLBACK, [], reserved=RES)
A.THEME = "race"; A.CARDS = "noir"; A.CLIP_TARGET = 0.0; A.MAX_HOLD, A.KEEP = 14.0, 10.0
A.ARCHIVE_OK = True; A.STRICT_POOLS = True; A.SPLIT_BY_SUBJECT = True
chapters = []

c = ch("ch00_hook", 0.6)
c.at(0, photo("m_250f", 2, "in", cap="Maserati 250F|1957"))
c.at("Circuito de Nürburgring", P("nurb"))
c.at("Un piloto argentino", P("m250"))
c.at("Ese día se convirtió", stat("5", "títulos mundiales de Fórmula 1", "según las fuentes", count=False))
c.at("Se llamaba Juan Manuel Fangio", photo("m_fangio", 3, "in", cap="Juan Manuel Fangio"))
c.at("Hoy vas a conocer la historia", title("Fangio", "el argentino que ganó con 4 marcas", "1950 – 1958", "fan"))
c.at("Desde los coches con los que corría", P("chev"))
c.at("Y vas a descubrir", P("fan"))
chapters.append(c)

c = ch("ch01")
c.at(0, P("balc"))
c.at("Era hijo de inmigrantes", P("fan"))
c.at("Su mundo eran los talleres", P("museo"))
c.at("Y en aquella Argentina", P("chev"))
c.at("Fangio empezó a correr", P("chev"))
c.at("Eran carreras durísimas", P("chev"))
c.at("Pero Fangio tenía un sueño", P("fan"))
c.at("En mil novecientos cincuenta nació", P("era"))
chapters.append(c)

c = ch("ch02")
c.at(0, say("¿Desde dónde nos estás viendo?", "VIENDO", 120))
c.at("Y si todavía no estás suscrito", cta("Suscríbete", "historias de autos clásicos", tv=True))
c.at("El primer gran auto de Fangio", photo("m_alfetta", 14, "in", cap="Alfa Romeo 159 Alfetta|1951"))
c.at("Era un auto muy rápido", P("alfa"))
c.at("Con Alfa Romeo, Fangio terminó", P("alfa"))
c.at("Pero en mil novecientos cincuenta y dos", P("fan"))
c.at("Pero Fangio volvió", P("fan"))
c.at("Ese año empezó la temporada con Maserati", P("m250"))
c.at("Y con Mercedes llegó", photo("m_w196", 7, "in", cap="Mercedes-Benz W196|1954"))
c.at("Tenía un motor de ocho", P("w196"))
c.at("Por su color", P("w196"))
c.at("Y Fangio se adaptó", P("w196"))
c.at("Con Maserati y Mercedes", stat("3", "títulos mundiales en 1955", "según las fuentes", count=False))
c.at("Ya tenía tres títulos", P("w196"))
c.at("Y entre aquellas victorias", P("fan"))
chapters.append(c)

c = ch("ch03")
c.at(0, P("w196"))
c.at("Y llegó a la marca más famosa", P("d50"))
c.at("La relación entre Fangio", P("fan"))
c.at("Pero los resultados llegaron", P("d50"))
c.at("En la última carrera", P("col"))
c.at("Gracias a ese gesto", P("d50"))
c.at("Y para mil novecientos cincuenta y siete", P("m250"))
c.at("Y hay que recordar", P("museo"))
c.at("Y con ese auto llegó", P("m250"))
chapters.append(c)

c = ch("ch04")
c.at(0, P("nurb"))
c.at("Fangio llegó a la carrera", P("m250"))
c.at("Entonces Fangio hizo algo", P("m250"))
c.at("Según los resultados oficiales", P("fan"))
c.at("En total, Fangio corrió", stat("24 / 51", "victorias en Fórmula 1", "según las fuentes", count=False))
c.at("Casi la mitad", P("fan"))
chapters.append(c)

c = ch("ch05", 2.5)
c.at(0, P("fan"))
c.at("Ese mismo año, Fangio decidió", P("fan"))
c.at("Su última carrera fue", P("era"))
c.at("Al bajar del auto", P("fan"))
c.at("Volvió a Argentina", P("balc"))
c.at("Y allí, con el tiempo", P("museo"))
c.at("Fangio murió", P("fan"))
c.at("Ganó con cuatro marcas", P("era"))
c.at("Y hay algo más", P("m250"))
c.at("Para millones de argentinos", P("museo"))
c.at("Y ahora te pregunto", P("fan"))
c.at("Y si has llegado hasta aquí", cta("Gracias por llegar al final", "suscríbete y déjame tu opinión", tv=True, remote=True))
chapters.append(c)

CTX = ["fan", "chev", "w196", "m250", "m250", "fan"]
print(A.finish(chapters, "ES27_FANGIO.mp4", CTX, subtitles="ES27.ass"))
