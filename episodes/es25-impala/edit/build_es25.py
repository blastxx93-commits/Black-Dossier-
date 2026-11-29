#!/usr/bin/env python3
"""ES25 Por qué todos querían un Impala. Race template. Regra: imagem = narração."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "engine"))
import aus_kit as A
from aus_kit import P, photo, stat, say, cta, title, ch

PHOTOS = {"58": ["m_imp58"], "59": ["m_imp59"], "6064": ["m_imp6064"], "ss": ["m_impss"], "65": ["m_imp65"], "64": ["m_imp64"],
          "lights": ["m_lights"], "dash": ["m_dash"], "low": ["m_lowrider", "m_lowrider2"], "hydra": ["m_hydra"],
          "whit": ["m_whittier"], "gal": ["m_galaxie"], "77": ["m_imp77"]}
CLIPS = json.load(open(os.path.join(HERE, "clips.json")))
GENERIC = CLIPS.pop("_generic", [])
FALLBACK = {k: [] for k in PHOTOS}
FALLBACK.update({"lights": ["6064"], "dash": ["6064"], "hydra": ["low"], "whit": ["low"], "64": ["6064"], "ss": ["6064"], "65": ["ss"]})
RES = ["m_imp65/7", "m_imp58/2", "m_imp59/11", "m_imp65/8", "m_imp64/14", "m_hydra/5", "m_whittier/5"]
A.setup(sys.argv[1], os.path.join(HERE, "skip.json"), PHOTOS, CLIPS, GENERIC, FALLBACK, [], reserved=RES)
A.THEME = "race"; A.CLIP_TARGET = 0.0; A.MAX_HOLD, A.KEEP = 14.0, 10.0
A.ARCHIVE_OK = True; A.STRICT_POOLS = True; A.SPLIT_BY_SUBJECT = True
chapters = []

c = ch("ch00_hook", 0.6)
c.at(0, photo("m_imp65", 7, "in", cap="Chevrolet Impala|1965"))
c.at("Un millón setenta y cuatro mil", stat("1.074.925", "Impala vendidos en 1965", "Chevrolet", count=True))
c.at("Ese auto era el Chevrolet Impala", P("65"))
c.at("Fue el auto de la familia americana", P("6064"))
c.at("La cultura de los lowriders", P("low"))
c.at("Hoy vas a conocer", title("El Chevrolet Impala", "el auto que todos querían", "1958 – 1985", "64"))
c.at("Cómo nació, por qué todos lo querían", P("58"))
c.at("y cómo un auto familiar", P("low"))
chapters.append(c)

c = ch("ch01")
c.at(0, P("58"))
c.at("Y los autos de entonces eran enormes", P("59"))
c.at("Chevrolet era la marca popular", P("58"))
c.at("La llamaron Impala", photo("m_imp58", 2, "in", cap="Chevrolet Impala|1958"))
c.at("Según las fuentes, aquel primer año", P("58"))
c.at("tres luces traseras a cada lado", P("lights"))
c.at("El éxito fue tan grande", P("59"))
c.at("El Impala de mil novecientos cincuenta y nueve", photo("m_imp59", 11, "in", cap="Chevrolet Impala|1959"))
c.at("Debajo, unas luces traseras", P("59"))
chapters.append(c)

c = ch("ch02")
c.at(0, say("¿Desde dónde nos estás viendo?", "VIENDO", 120))
c.at("Y si todavía no estás suscrito", cta("Suscríbete", "historias de autos clásicos", tv=True))
c.at("Durante los años sesenta", P("6064"))
c.at("Pero las tres luces traseras se quedaron", P("lights"))
c.at("Y entonces llegó una versión", P("ss"))
c.at("De repente, el auto del padre", P("ss"))
c.at("Y cada año que pasaba", P("gal"))
c.at("Y los concesionarios presentaban", P("6064"))
c.at("Y llegó mil novecientos sesenta y cinco", photo("m_imp65", 8, "in", cap="Chevrolet Impala|1965"))
c.at("Más de un millón de unidades", P("65"))
c.at("¿Por qué todos lo querían?", P("65"))
c.at("Y hay que imaginar cómo era", P("dash"))
chapters.append(c)

c = ch("ch03")
c.at(0, P("6064"))
c.at("Según las fuentes, en México", P("6064"))
c.at("Y según algunas fuentes", P("65"))
c.at("Pero la historia más fascinante", P("low"))
c.at("En los años cincuenta y sesenta, muchos", P("low"))
c.at("Su lema, según cuentan", P("low"))
c.at("Y aquí entra el Impala", P("6064"))
c.at("Para aquellos jóvenes", P("low"))
chapters.append(c)

c = ch("ch04")
c.at(0, P("low"))
c.at("Instaló en su auto un sistema hidráulico", photo("m_hydra", 5, "in", cap="Lowrider|suspensión hidráulica"))
c.at("Fue una revolución", P("hydra"))
c.at("En los años setenta, según las fuentes", photo("m_whittier", 5, "in", cap="Whittier Boulevard|East Los Angeles"))
c.at("Y de todos los Impala, hubo un año", photo("m_imp64", 14, "in", cap="Chevrolet Impala|1964"))
c.at("Según la propia Chevrolet", P("64"))
c.at("Uno de los lowriders más famosos", P("low"))
c.at("Lo curioso es que", P("low"))
chapters.append(c)

c = ch("ch05", 2.5)
c.at(0, P("low"))
c.at("Y mientras tanto, ¿qué pasó", P("77"))
c.at("Volvería después", P("77"))
c.at("En total, según las fuentes", stat("+13.000.000", "Impala vendidos (1958 – 1996)", "según las fuentes", count=False))
c.at("Hoy, un Impala de los años sesenta", P("64"))
c.at("Y si te fijas, la historia del Impala", P("59"))
c.at("Pero mientras los autos nuevos", P("low"))
c.at("Por eso todos querían un Impala", P("65"))
c.at("Y ahora te pregunto a ti", P("low"))
c.at("Y si has llegado hasta aquí", cta("Gracias por llegar al final", "suscríbete y déjame tu opinión", tv=True, remote=True))
chapters.append(c)

CTX = ["65", "58", "65", "low", "low", "low"]
print(A.finish(chapters, "ES25_IMPALA.mp4", CTX, subtitles="ES25.ass"))
