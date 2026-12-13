#!/usr/bin/env python3
"""ES32 Solo quedaron 3 (sobrevivientes). Cards noir, motion "pulse". Regra: imagem = narração."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "engine"))
import aus_kit as A
from aus_kit import P, photo, stat, say, cta, title, ch, rank

PHOTOS = {"xkss": ["m_xkss"], "mop": ["m_mopetta"], "cgs": ["m_cgs"], "fut": ["m_futura2", "m_futura"],
          "aur": ["m_aurora2"], "z103": ["m_z103"], "z102": ["m_z102"], "ship": ["m_norseman2"],
          "uhl": ["m_uhlenhaut"], "slr": ["m_slr"], "bat": ["m_bat"], "mix": []}
CLIPS = json.load(open(os.path.join(HERE, "clips.json")))
GENERIC = CLIPS.pop("_generic", [])
FALLBACK = {k: [] for k in PHOTOS}
FALLBACK.update({"mix": ["xkss", "cgs", "z102", "slr", "bat", "uhl"], "uhl": ["slr"], "z103": ["z102"]})
RES = ["m_xkss/1", "m_mopetta/1", "m_cgs/3", "m_futura2/1", "m_aurora2/1", "m_z103/5", "m_uhlenhaut/13", "m_bat/7"]
A.setup(sys.argv[1], os.path.join(HERE, "skip.json"), PHOTOS, CLIPS, GENERIC, FALLBACK, [], reserved=RES)
A.THEME = "race"; A.CARDS = "noir"; A.CARD_BG = "prev"
A.MOTION = "pulse"; A.CLIP_TARGET = 0.0; A.MAX_HOLD, A.KEEP = 20.0, 14.0
A.ARCHIVE_OK = True; A.STRICT_POOLS = True; A.SPLIT_BY_SUBJECT = True
chapters = []

c = ch("ch00_hook", 0.6)
c.at(0, P("uhl"))
c.at("Uno se vendió por ciento treinta", stat("135 M€", "el auto más caro de la historia", "según las fuentes", count=False)|{"nobg": True})
c.at("De este otro, se fabricaron tres", P("bat"))
c.at("Y de este, no queda ninguno", say("En el fondo del Atlántico", "Atlántico", 110)|{"nobg": True})
c.at("Hoy vas a conocer diez", title("Solo quedaron 3", "los autos más raros que sobrevivieron", "1953 – 1963", "bat"))
c.at("Autos que escaparon", P("xkss"))
c.at("Empezamos con el número diez", P("bat"))
chapters.append(c)

c = ch("ch01")
c.at(0, rank("10", "Jaguar XKSS", "m_xkss", 1, tag="16 fabricados"))
c.at("Inglaterra, mil novecientos cincuenta y siete", P("xkss"))
c.at("Jaguar planeó fabricar veinticinco", stat("25 → 16", "el incendio destruyó nueve", "según las fuentes", count=False))
c.at("Era un auto muy incómodo", P("xkss"))
c.at("Uno de sus dueños más famosos", P("xkss"))
c.at("Número nueve", rank("9", "Brütsch Mopetta", "m_mopetta", 1, tag="≈5 sobreviven"))
c.at("Y ahora, uno de los autos más pequeños", P("mop"))
c.at("Y estuvo a punto de ser un éxito", P("mop"))
c.at("Según las fuentes, se fabricaron solo catorce", stat("14 → 5", "fabricados → sobrevivientes", "según las fuentes", count=False))
c.at("Número ocho", rank("8", "Corvette Grand Sport", "m_cgs", 3, tag="5 de 5 sobreviven"))
c.at("A principios de los años sesenta, el ingeniero", P("cgs"))
c.at("Los Grand Sport tenían", say("Fibra de vidrio · chasis ligero", "ligero", 110))
c.at("Pero General Motors decidió", stat("125 → 5", "planeados → fabricados", "según las fuentes", count=False))
c.at("Y lo más sorprendente", P("cgs"))
c.at("Uno de ellos, según las fuentes, se vendió", stat("+18 M US$", "el Corvette más caro de la historia", "según las fuentes", count=False))
chapters.append(c)

c = ch("ch02")
c.at(0, say("¿Desde dónde nos estás viendo?", "VIENDO", 120))
c.at("Y si todavía no estás suscrito", cta("Suscríbete", "historias de autos clásicos", tv=True))
c.at("Y no te vayas", say("Ahora: los autos de los que solo queda uno", "solo queda uno", 100))
c.at("Vamos con el número siete", rank("7", "Lincoln Futura", "m_futura2", 1, tag="1 en el mundo"))
c.at("En mil novecientos cincuenta y cinco, Ford", P("fut"))
c.at("Solo existió uno", P("fut"))
c.at("En dos mil trece", stat("4,6 M US$", "subasta de 2013", "según las fuentes", count=False))
c.at("Llegamos al número seis", rank("6", "Aurora", "m_aurora2", 1, tag="1 en el mundo"))
c.at("Este es el auto más extraño", P("aur"))
c.at("Tenía un parabrisas curvo", P("aur"))
c.at("Durante años, el único Aurora", P("aur"))
c.at("Y llegamos al número cinco", say("Nº 5 · Oldsmobile F-88", "F-88", 120)|{"nobg": True})
c.at("En los años cincuenta, General Motors", say("GM Motorama: los autos del futuro", "Motorama", 100)|{"nobg": True})
c.at("El Oldsmobile F ochenta y ocho, presentado", stat("1", "único F-88 superviviente", "según las fuentes", count=False)|{"nobg": True})
c.at("En dos mil cinco, se vendió", stat("+3 M US$", "subasta de 2005", "según las fuentes", count=False)|{"nobg": True})
chapters.append(c)

c = ch("ch03")
c.at(0, rank("4", "Pegaso Z-103", "m_z103", 5, tag="≈3 originales"))
c.at("Volvemos a España", P("z102"))
c.at("Pero la empresa decidió", P("z103"))
c.at("Número tres", say("Nº 3 · Chrysler Norseman", "Norseman", 120)|{"nobg": True})
c.at("Y aquí está el auto que no sobrevivió", say("0 sobrevivientes", "0", 140)|{"nobg": True})
c.at("Cuando estuvo terminado", P("ship"))
c.at("Según las fuentes, el Norseman sigue allí", say("≈80 metros bajo el mar", "80 metros", 110))
chapters.append(c)

c = ch("ch04")
c.at(0, rank("2", "Mercedes 300 SLR Uhlenhaut", "m_uhlenhaut", 13, tag="2 fabricados"))
c.at("Este es, según las fuentes", P("slr"))
c.at("Por fuera parecía", P("uhl"))
c.at("Uno de ellos lo usaba", P("uhl"))
c.at("Solo se fabricaron dos", P("uhl"))
c.at("Según las fuentes, se vendió por", stat("135.000.000 €", "Uhlenhaut Coupé · mayo de 2022", "según las fuentes", count=False))
c.at("El otro sigue en el museo", P("uhl"))
chapters.append(c)

c = ch("ch05", 2.5)
c.at(0, rank("1", "Alfa Romeo BAT 5 · 7 · 9", "m_bat", 7, tag="3 de 3 sobreviven"))
c.at("En los años cincuenta, Alfa Romeo", P("bat"))
c.at("Y parecían salidos", P("bat"))
c.at("Cada uno era diferente", P("bat"))
c.at("Pero la historia más bonita", P("bat"))
c.at("En dos mil veinte", stat("≈14,8 M US$", "los tres BAT, juntos (2020)", "según las fuentes", count=False))
c.at("Si te fijas, todos estos autos", P("mix"))
c.at("Y ahora te pregunto a ti", P("mix"))
c.at("Y si has llegado hasta aquí", cta("Gracias por llegar al final", "suscríbete y déjame tu opinión", tv=True, remote=True))
chapters.append(c)

CTX = ["bat", "xkss", "fut", "z102", "uhl", "bat"]
print(A.finish(chapters, "ES32_SOBREVIVIENTES.mp4", CTX, subtitles="ES32.ass"))
