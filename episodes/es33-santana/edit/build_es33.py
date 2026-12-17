#!/usr/bin/env python3
"""ES33 Santana, el Land Rover español. Cards noir, motion padrão (race). Regra: imagem = narração."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "engine"))
import aus_kit as A
from aus_kit import P, photo, stat, say, cta, title, ch

K = ["badge", "esp", "s88", "smil", "s2500", "s109", "sligero", "ffc", "anibal", "ps10", "spark", "massif", "linares", "lr2", "campo"]
PHOTOS = {k: ["m_" + k] for k in K}
CLIPS = json.load(open(os.path.join(HERE, "clips.json")))
GENERIC = CLIPS.pop("_generic", [])
FALLBACK = {k: [] for k in PHOTOS}
FALLBACK.update({"s88": ["s109", "s2500"], "s109": ["s88", "s2500"], "s2500": ["s88", "s109"], "smil": ["sligero", "s88"],
                 "sligero": ["smil", "s88"], "ffc": ["s109", "s88"], "esp": ["s88"], "badge": ["s88"], "ps10": ["anibal"], "anibal": ["ps10", "massif"],
                 "massif": ["anibal"], "spark": ["linares", "campo"], "linares": ["campo"], "campo": ["linares"],
                 "lr2": []})
A.setup(sys.argv[1], os.path.join(HERE, "skip.json"), PHOTOS, CLIPS, GENERIC, FALLBACK, [], reserved=[])
A.THEME = "race"; A.CARDS = "noir"; A.CARD_BG = "prev"
A.MOTION = None; A.CLIP_TARGET = 0.0; A.MAX_HOLD, A.KEEP = 20.0, 14.0
A.ARCHIVE_OK = True; A.STRICT_POOLS = True; A.SPLIT_BY_SUBJECT = True
chapters = []

c = ch("ch00_hook", 0.6)
c.at(0, P("s88"))
c.at("Una pequeña fábrica andaluza", P("linares"))
c.at("copió el todoterreno más famoso", P("lr2"))
c.at("Llegó a dar trabajo", stat("≈7.000", "empleos, con sus empresas auxiliares", "según las fuentes", count=False))
c.at("Y aun así, fue abandonado", P("spark"))
c.at("Primero por los ingleses", P("lr2"))
c.at("Después por los japoneses", say("Abandonado 3 veces", "3 veces", 110))
c.at("Hoy te cuento la historia", title("Santana", "el Land Rover español", "Linares · 1956–2011", "s109"))
chapters.append(c)

c = ch("ch01")
c.at(0, P("linares"))
c.at("España salía de una posguerra", P("campo"))
c.at("En mil novecientos cincuenta y cuatro, el Gobierno", P("linares"))
c.at("Se llamaba Metalúrgica de Santa Ana", say("Metalúrgica de Santa Ana", "Santa Ana", 110))
c.at("Pero sus dueños tenían", P("campo"))
c.at("Y en aquel momento, el mejor vehículo", P("lr2"))
c.at("Así que, según las fuentes", P("lr2"))
c.at("Y consiguió algo increíble", P("badge"))
c.at("No era la única", P("lr2"))
c.at("Al principio, el trabajo era sencillo", P("lr2"))
c.at("Poco a poco, la fábrica", P("s88"))
c.at("Y según las fuentes, en mil novecientos sesenta y ocho", stat("100 %", "piezas fabricadas en España · 1968", "según las fuentes", count=False))
c.at("Los primeros modelos eran", P("s88"))
c.at("Pero para los agricultores", P("s109"))
c.at("Antes de seguir", say("¿Desde dónde nos estás viendo?", "VIENDO", 120))
c.at("Y si todavía no estás suscrito", cta("Suscríbete", "historias de coches clásicos", tv=True))
chapters.append(c)

c = ch("ch02")
c.at(0, P("s109"))
c.at("Eso significaba que los Santana", P("s88"))
c.at("Según las fuentes, gracias a eso", P("s109"))
c.at("Y había otro detalle", P("lr2"))
c.at("Así que Santana empezó", P("s88"))
c.at("Desde mil novecientos sesenta y ocho", P("s88"))
c.at("En los años setenta llegó", P("esp"))
c.at("Y luego llegaron las mejoras", say("Antes que Land Rover", "Antes", 110))
c.at("Las ballestas parabólicas", P("s88"))
c.at("Imagina la escena", P("s109"))
chapters.append(c)

c = ch("ch03")
c.at(0, P("s2500"))
c.at("Según las fuentes, hacia mil novecientos ochenta y dos", stat("75 CV", "Santana Turbo · turbo Garrett", "según las fuentes", count=False))
c.at("Y ese mismo año", say("Santana Cazorla · 6 cilindros", "6 cilindros", 100))
c.at("Las fechas exactas", P("s2500"))
c.at("Y luego estaba el Ligero", P("sligero"))
c.at("El ejército británico", P("smil"))
c.at("Land Rover nunca lo vendió", P("sligero"))
c.at("Y lo mismo pasó con los camiones", P("ffc"))
c.at("En mil novecientos ochenta y tres", P("s2500"))
c.at("¿Y qué hizo Santana?", P("s88"))
chapters.append(c)

c = ch("ch04")
c.at(0, P("s2500"))
c.at("El primero llegó desde Inglaterra", P("lr2"))
c.at("Santana se quedó sola", P("s2500"))
c.at("Para entonces, la fábrica ya tenía", say("Suzuki · Samurai · Vitara", "Suzuki", 110))
c.at("En mil novecientos noventa y uno", P("linares"))
c.at("Primero, según las fuentes", P("s2500"))
c.at("Y un año después", P("linares"))
c.at("Una peseta", stat("1 peseta", "precio de la fábrica · 1995", "según las fuentes", count=False))
chapters.append(c)

c = ch("ch05", 2.5)
c.at(0, P("linares"))
c.at("Aun así, Linares no se rindió", P("anibal"))
c.at("Se llamó PS diez", P("ps10"))
c.at("Después llegó otro socio", P("massif"))
c.at("Pero no fue suficiente", P("massif"))
c.at("En febrero de dos mil once", stat("83 %", "votó cerrar Santana · 2011", "según las fuentes", count=False))
c.at("Y Linares lo notó", P("linares"))
c.at("La fábrica que llegó", P("spark"))
c.at("Hoy, los viejos Santana", P("s109"))
c.at("Y en octubre de dos mil veinticinco", say("Santana vuelve · 2025", "2025", 110))
c.at("Una pequeña fábrica de arados", P("s88"))
c.at("Y ahora te pregunto", P("s109"))
c.at("Y si has llegado hasta aquí", cta("Gracias por llegar al final", "suscríbete y déjame tu opinión", tv=True, remote=True))
chapters.append(c)

CTX = ["s88", "linares", "s109", "s2500", "s2500", "linares"]
print(A.finish(chapters, "ES33_SANTANA.mp4", CTX, subtitles="ES33.ass"))
