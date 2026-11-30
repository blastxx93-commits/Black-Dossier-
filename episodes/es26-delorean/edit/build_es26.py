#!/usr/bin/env python3
"""ES26 DeLorean. Race template, cards noir. Regra: imagem = narração."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "engine"))
import aus_kit as A
from aus_kit import P, photo, stat, say, cta, title, ch

PHOTOS = {"dmc": ["m_dmc", "m_dmc2", "m_dunmurry", "m_dmcshow"], "doors": ["m_dmcdoors", "m_dmcdoors2"], "int": ["m_dmcint"], "eng": ["m_dmcengine"],
          "jzd": ["m_jzd"], "gto": ["m_gto"], "fire": ["m_firebird"], "bttf": ["m_bttf"], "show": ["m_dmcshow"]}
CLIPS = json.load(open(os.path.join(HERE, "clips.json")))
GENERIC = CLIPS.pop("_generic", [])
FALLBACK = {k: [] for k in PHOTOS}
FALLBACK.update({"dmc": ["doors", "int", "eng", "bttf"], "doors": ["dmc"], "int": ["dmc"], "eng": ["dmc"], "jzd": ["dmc"], "show": ["dmc"], "bttf": ["show"]})
RES = ["m_dmcdoors/10", "m_jzd/1", "m_gto/12", "m_bttf/3", "m_dmc/2"]
A.setup(sys.argv[1], os.path.join(HERE, "skip.json"), PHOTOS, CLIPS, GENERIC, FALLBACK, [], reserved=RES)
A.THEME = "race"; A.CARDS = "noir"; A.CLIP_TARGET = 0.0; A.MAX_HOLD, A.KEEP = 14.0, 10.0
A.ARCHIVE_OK = True; A.STRICT_POOLS = True; A.SPLIT_BY_SUBJECT = True
chapters = []

c = ch("ch00_hook", 0.6)
c.at(0, photo("m_dmcdoors", 10, "in", cap="DeLorean DMC-12|1981"))
c.at("Una carrocería de acero inoxidable", P("dmc"))
c.at("Y en una película de mil novecientos ochenta y cinco", photo("m_bttf", 3, "in", cap="DeLorean|la máquina del tiempo"))
c.at("Es el DeLorean", P("dmc"))
c.at("Y un creador que terminó arrestado", photo("m_jzd", 1, "in", cap="John Z. DeLorean"))
c.at("Hoy vas a conocer", title("El DeLorean", "el auto del futuro que fracasó", "1981 – 1982", "dmc"))
c.at("por qué fracasó", P("dmc"))
chapters.append(c)

c = ch("ch01")
c.at(0, P("jzd"))
c.at("En los años cincuenta y sesenta trabajó", P("gto"))
c.at("el Pontiac GTO, de mil novecientos sesenta y cuatro", photo("m_gto", 12, "in", cap="Pontiac GTO|1964"))
c.at("Después llegaron otros éxitos", P("fire"))
c.at("Era alto, elegante", P("jzd"))
c.at("Pero DeLorean tenía otro sueño", P("dmc"))
c.at("Su idea era revolucionaria", P("dmc"))
c.at("Para el diseño, contrató", P("dmc"))
c.at("las puertas de alas de gaviota", P("doors"))
c.at("Y para la carrocería", P("dmc"))
c.at("Y había otro detalle muy curioso", P("doors"))
chapters.append(c)

c = ch("ch02")
c.at(0, say("¿Desde dónde nos estás viendo?", "VIENDO", 120))
c.at("Y si todavía no estás suscrito", cta("Suscríbete", "historias de autos clásicos", tv=True))
c.at("DeLorean tenía el diseño", P("dmc"))
c.at("DeLorean vio la oportunidad", P("dmc"))
c.at("Así que DeLorean construyó su fábrica", stat("+1.600", "trabajadores en la fábrica de Dunmurry", "según las fuentes", count=False))
c.at("Pero los problemas empezaron muy pronto", P("dmc"))
c.at("Para sacar el proyecto adelante", P("eng"))
c.at("Y finalmente, según las fuentes, el veintiuno de enero", stat("21 · 01 · 1981", "sale el primer DeLorean DMC-12", "según las fuentes", count=False))
chapters.append(c)

c = ch("ch03")
c.at(0, P("doors"))
c.at("El primer problema era el motor", P("eng"))
c.at("El segundo problema era el precio", stat("≈25.000 US$", "precio del DeLorean (1981)", "según las fuentes", count=False))
c.at("El tercer problema era la calidad", P("int"))
c.at("Y el cuarto problema fue el momento", P("dmc"))
c.at("Además, el DeLorean tenía un problema de imagen", P("int"))
c.at("Las ventas fueron un desastre", P("dmc"))
c.at("DeLorean necesitaba dinero", P("jzd"))
chapters.append(c)

c = ch("ch04")
c.at(0, P("jzd"))
c.at("Las imágenes dieron la vuelta al mundo", P("dmc"))
c.at("¿Cuántos DeLorean se fabricaron", stat("≈9.000", "DeLorean fabricados (1981 – 1982)", "según las fuentes", count=False))
c.at("Pero la historia tuvo un giro", P("dmc"))
c.at("John DeLorean quedó libre", P("jzd"))
c.at("Y aquí podría haber terminado", P("dmc"))
chapters.append(c)

c = ch("ch05", 2.5)
c.at(0, P("bttf"))
c.at("Según cuentan, los productores", P("doors"))
c.at("En la película, el DeLorean lleva", P("bttf"))
c.at("La película fue un éxito mundial", P("bttf"))
c.at("Y la ironía es enorme", P("show"))
c.at("¿Qué nos enseña", P("dmc"))
c.at("Hoy, más de cuarenta años después", P("show"))
c.at("Y hay un detalle que muchos no conocen", P("show"))
c.at("Y otro dato curioso", P("dmc"))
c.at("Y ahora te pregunto a ti", P("bttf"))
c.at("Y si has llegado hasta aquí", cta("Gracias por llegar al final", "suscríbete y déjame tu opinión", tv=True, remote=True))
chapters.append(c)

CTX = ["dmc", "dmc", "dmc", "dmc", "dmc", "bttf"]
print(A.finish(chapters, "ES26_DELOREAN.mp4", CTX, subtitles="ES26.ass"))
