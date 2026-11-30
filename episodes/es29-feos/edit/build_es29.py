#!/usr/bin/env python3
"""ES29 Autos más feos. Race template, cards noir. Regra: imagem = narração."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "engine"))
import aus_kit as A
from aus_kit import P, photo, stat, say, cta, title, ch, rank

PHOTOS = {"2cv": ["m_2cv"], "meh": ["m_mehari"], "iset": ["m_isetta"], "ami": ["m_ami6"], "pacer": ["m_pacer"],
          "gur": ["m_gurgel", "m_gurgel2"], "mul": ["m_multipla", "m_multipla2"], "m600": ["m_multipla600"], "r4f": ["m_r4f"],
          "dyane": ["m_dyane"], "bras": ["m_brasilia"]}
CLIPS = json.load(open(os.path.join(HERE, "clips.json")))
GENERIC = CLIPS.pop("_generic", [])
FALLBACK = {k: [] for k in PHOTOS}
FALLBACK.update({"gur": [], "2cv": ["dyane"], "meh": [], "ami": []})
RES = ["m_2cv/11", "m_mehari/10", "m_isetta/11", "m_ami6/13", "m_pacer/11", "m_gurgel/3", "m_multipla/3"]
A.setup(sys.argv[1], os.path.join(HERE, "skip.json"), PHOTOS, CLIPS, GENERIC, FALLBACK, [], reserved=RES)
A.THEME = "race"; A.CARDS = "noir"; A.CLIP_TARGET = 0.0; A.MAX_HOLD, A.KEEP = 20.0, 13.0
A.ARCHIVE_OK = True; A.STRICT_POOLS = True; A.SPLIT_BY_SUBJECT = True
chapters = []

c = ch("ch00_hook", 0.6)
c.at(0, P("2cv"))
c.at("Una ventana trasera inclinada", P("ami"))
c.at("Una puerta que se abre por delante", P("iset"))
c.at("Una carrocería de plástico", P("meh"))
c.at("Un auto con forma de pecera", P("pacer"))
c.at("Hoy vas a conocer siete autos", title("Los 7 autos más feos", "de España y Latinoamérica", "1948 – 1998", "mul"))
c.at("Porque a veces", P("2cv"))
chapters.append(c)

c = ch("ch01")
c.at(0, rank("7", "Citroën 2CV", "m_2cv", 11, tag="Francia · España · Argentina"))
c.at("Sí, ya sé que muchos", P("2cv"))
c.at("Y es que la idea de Citroën", P("2cv"))
c.at("Por dentro era todavía", P("2cv"))
c.at("Pero aquel auto feo", stat("1948 – 1990", "más de 40 años de producción", "según las fuentes", count=False))
c.at("Y se fabricó también en España", P("2cv"))
c.at("Número seis", rank("6", "Citroën Méhari", "m_mehari", 10, tag="Francia · España"))
c.at("Si el Dos Caballos era sencillo", P("meh"))
c.at("Su forma era como una caja", P("meh"))
c.at("El Méhari también se fabricó", P("meh"))
c.at("Según las fuentes, se fabricaron alrededor", stat("≈145.000", "Méhari fabricados", "según las fuentes", count=False))
c.at("Hoy, un Méhari", P("meh"))
chapters.append(c)

c = ch("ch02")
c.at(0, say("¿Desde dónde nos estás viendo?", "VIENDO", 120))
c.at("Y si todavía no estás suscrito", cta("Suscríbete", "historias de autos clásicos", tv=True))
c.at("Número cinco", rank("5", "Romi-Isetta", "m_isetta", 11, tag="Brasil"))
c.at("Este es uno de los autos", P("iset"))
c.at("Y en Brasil, esta pequeña burbuja", P("iset"))
c.at("Imagínate la escena", P("iset"))
c.at("El Romi-Isetta no se vendió", stat("≈3.000", "Romi-Isetta fabricados", "según las fuentes", count=False))
c.at("Era muy pequeño", P("iset"))
c.at("Número cuatro", rank("4", "Citroën Ami 6", "m_ami6", 13, tag="Francia · Argentina"))
c.at("Y otra vez Citroën", P("ami"))
c.at("Su detalle más polémico", P("ami"))
c.at("Además, el Ami seis", P("ami"))
c.at("Y sin embargo", P("ami"))
chapters.append(c)

c = ch("ch03")
c.at(0, rank("3", "AMC Pacer", "m_pacer", 11, tag="Estados Unidos"))
c.at("Viajamos a Estados Unidos", P("pacer"))
c.at("El Pacer, presentado", P("pacer"))
c.at("Por dentro, el Pacer", P("pacer"))
c.at("Al principio se vendió bien", P("pacer"))
c.at("Número dos", rank("2", "Gurgel BR-800", "m_gurgel", 3, tag="Brasil"))
c.at("Volvemos a Brasil", P("gur"))
c.at("Y a finales de los años ochenta", P("gur"))
c.at("Gurgel tenía grandes planes", P("gur"))
chapters.append(c)

c = ch("ch04")
c.at(0, rank("1", "Fiat Multipla", "m_multipla", 3, tag="Italia · España"))
c.at("Fue presentado en mil novecientos noventa y ocho", P("mul"))
c.at("Pero si miras por dentro", P("mul"))
c.at("Y aquí viene la gran ironía", P("mul"))
c.at("Fiat, al final", photo("m_multipla", 6, "in", cap="Fiat Multipla|rediseño"))
chapters.append(c)

c = ch("ch05", 2.5)
c.at(0, P("r4f"))
c.at("Por ejemplo, el Renault cuatro", P("r4f"))
c.at("O el Citroën Dyane", P("dyane"))
c.at("O la Volkswagen Brasilia", P("bras"))
c.at("Y no podemos olvidar", P("m600"))
c.at("Si te fijas, casi todos", P("2cv"))
c.at("La ventana invertida", P("ami"))
c.at("Y la historia demuestra", P("meh"))
c.at("Y hay algo más que nos enseña", P("2cv"))
c.at("Cuando apareció el Multipla", P("mul"))
c.at("Y ahora te pregunto a ti", P("pacer"))
c.at("Y si has llegado hasta aquí", cta("Gracias por llegar al final", "suscríbete y déjame tu opinión", tv=True, remote=True))
chapters.append(c)

CTX = ["mul", "2cv", "iset", "pacer", "mul", "mul"]
print(A.finish(chapters, "ES29_FEOS.mp4", CTX, subtitles="ES29.ass"))
