#!/usr/bin/env python3
"""ES30 15 autos tontos. Race template, cards noir. Regra: imagem = narração."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "engine"))
import aus_kit as A
from aus_kit import P, photo, stat, say, cta, title, ch, rank

PHOTOS = {"bug": ["m_bug"], "janus": ["m_janus"], "c5": ["m_c5"], "brat": ["m_brat"], "lag": ["m_lagonda"],
          "trab": ["m_trabant"], "brick": ["m_bricklin"], "yugo": ["m_yugo"], "grem": ["m_gremlin"],
          "edsel": ["m_edsel"], "amphi": ["m_amphi"], "turb": ["m_turbine"], "peel": ["m_peel"],
          "cim": ["m_cimarron"], "cav": ["m_cavalier"], "nuc": ["m_nucleon"]}
CLIPS = json.load(open(os.path.join(HERE, "clips.json")))
GENERIC = CLIPS.pop("_generic", [])
FALLBACK = {k: [] for k in PHOTOS}
ALL = ["edsel", "amphi", "turb", "grem", "trab", "brick", "lag", "janus", "bug", "brat", "yugo"]
FALLBACK.update({"mix": ALL, "cim": ["cav"], "cav": ["cim"]})
PHOTOS["mix"] = []
RES = ["m_bug/7", "m_janus/5", "m_c5/1", "m_brat/9", "m_lagonda/3", "m_trabant/1", "m_bricklin/5", "m_yugo/11",
       "m_gremlin/12", "m_edsel/14", "m_amphi/5", "m_turbine/6", "m_peel/10", "m_cimarron/1", "m_nucleon/2"]
A.setup(sys.argv[1], os.path.join(HERE, "skip.json"), PHOTOS, CLIPS, GENERIC, FALLBACK, [], reserved=RES)
A.THEME = "race"; A.CARDS = "noir"; A.CLIP_TARGET = 0.0; A.MAX_HOLD, A.KEEP = 18.0, 12.0
A.ARCHIVE_OK = True; A.STRICT_POOLS = True; A.SPLIT_BY_SUBJECT = True
chapters = []

c = ch("ch00_hook", 0.6)
c.at(0, say("¿Un auto sin marcha atrás?", "SIN MARCHA ATRÁS", 110))
c.at("Un auto que, en vez de motor", say("¿Un auto con reactor nuclear?", "NUCLEAR", 110))
c.at("Y un Cadillac de lujo", say("¿Un Cadillac que era un Chevrolet?", "CHEVROLET", 110))
c.at("Los tres existieron", P("edsel"))
c.at("Antes, vas a conocer quince", title("15 autos tan tontos", "que uno era atómico", "1957 – 1985", "amphi"))
c.at("Autos que eran barcos", P("amphi"))
c.at("Ideas que, en una reunión", P("turb"))
chapters.append(c)

c = ch("ch01")
c.at(0, rank("15", "Bond Bug", "m_bug", 7, tag="Inglaterra · 1970"))
c.at("Inglaterra, mil novecientos setenta", P("bug"))
c.at("Era divertido", P("bug"))
c.at("Número catorce", rank("14", "Zündapp Janus", "m_janus", 5, tag="Alemania · 1957"))
c.at("En Alemania, a finales", P("janus"))
c.at("El nombre venía de Jano", P("janus"))
c.at("Número trece", rank("13", "Sinclair C5", "m_c5", 1, tag="Inglaterra · 1985"))
c.at("En mil novecientos ochenta y cinco, el inventor", P("c5"))
c.at("El problema era casi todo", P("c5"))
c.at("Y para colmo", P("c5"))
chapters.append(c)

c = ch("ch02")
c.at(0, say("¿Desde dónde nos estás viendo?", "VIENDO", 120))
c.at("Y si todavía no estás suscrito", cta("Suscríbete", "historias de autos clásicos", tv=True))
c.at("Número doce", rank("12", "Subaru BRAT", "m_brat", 9, tag="Japón · 1978"))
c.at("Este tiene una historia", P("brat"))
c.at("Subaru quería vender", P("brat"))
c.at("Imagínate viajar", P("brat"))
c.at("Número once", rank("11", "Aston Martin Lagonda", "m_lagonda", 3, tag="Inglaterra · 1976"))
c.at("A mediados de los años setenta, la elegante", P("lag"))
c.at("El diseño era espectacular", P("lag"))
c.at("Número diez", rank("10", "Trabant", "m_trabant", 1, tag="Alemania del Este"))
c.at("En la Alemania del Este", P("trab"))
c.at("Tenía un motor de dos tiempos", P("trab"))
c.at("Cuando cayó el muro", P("trab"))
chapters.append(c)

c = ch("ch03")
c.at(0, rank("9", "Bricklin SV-1", "m_bricklin", 5, tag="Canadá · 1974"))
c.at("A mediados de los años setenta, el empresario", P("brick"))
c.at("Tenía puertas de alas de gaviota", P("brick"))
c.at("Número ocho", rank("8", "Yugo", "m_yugo", 11, tag="Yugoslavia · 1985"))
c.at("Según las fuentes, fue el mismo", P("yugo"))
c.at("Se anunciaba como el auto nuevo", stat("3.990 US$", "precio del Yugo en Estados Unidos", "según las fuentes", count=False))
c.at("Al principio se vendió", P("yugo"))
c.at("Curiosamente, en su país", P("yugo"))
c.at("Número siete", rank("7", "AMC Gremlin", "m_gremlin", 12, tag="Estados Unidos · 1970"))
c.at("Ya hablamos del Pacer", P("grem"))
c.at("Y para completar la historia", P("grem"))
c.at("Y sin embargo, el Gremlin", P("grem"))
chapters.append(c)

c = ch("ch04")
c.at(0, rank("6", "Edsel", "m_edsel", 14, tag="Estados Unidos · 1958"))
c.at("Este es, para muchos", P("edsel"))
c.at("Y hasta el nombre", P("edsel"))
c.at("Pero el público quedó", P("edsel"))
c.at("Según las fuentes, la marca Edsel", P("edsel"))
c.at("Número cinco", rank("5", "Amphicar", "m_amphi", 5, tag="Alemania · 1961"))
c.at("El Amphicar tenía ruedas", P("amphi"))
c.at("El problema es que", P("amphi"))
c.at("Y según cuentan, el presidente", P("amphi"))
c.at("Número cuatro", rank("4", "Chrysler Turbine", "m_turbine", 6, tag="Estados Unidos · 1963"))
c.at("A principios de los años sesenta, Chrysler", P("turb"))
c.at("La turbina podía funcionar", P("turb"))
c.at("Pero gastaba mucho", P("turb"))
chapters.append(c)

c = ch("ch05", 2.5)
c.at(0, say("Los tres enigmas", "ENIGMAS", 120))
c.at("Número tres", rank("3", "Peel P50", "m_peel", 10, tag="Isla de Man · 1962"))
c.at("Según el libro Guinness", P("peel"))
c.at("Y no tenía marcha atrás", P("peel"))
c.at("Muchos años después", P("peel"))
c.at("Número dos", rank("2", "Cadillac Cimarron", "m_cimarron", 1, tag="Estados Unidos · 1982"))
c.at("Pero en vez de diseñar uno nuevo", P("cav"))
c.at("Se llamó Cadillac Cimarron", P("cim"))
c.at("Los clientes no se dejaron", P("cim"))
c.at("Y número uno", rank("1", "Ford Nucleon", "m_nucleon", 2, tag="Estados Unidos · 1958"))
c.at("En vez de motor de gasolina", P("nuc"))
c.at("Y el diseño era tan futurista", P("nuc"))
c.at("Por suerte, el Nucleon", P("nuc"))
c.at("Si te fijas, casi todas", P("mix"))
c.at("Y ahora te pregunto", P("mix"))
c.at("Y si has llegado hasta aquí", cta("Gracias por llegar al final", "suscríbete y déjame tu opinión", tv=True, remote=True))
chapters.append(c)

CTX = ["edsel", "bug", "brat", "brick", "edsel", "peel"]
print(A.finish(chapters, "ES30_TONTOS.mp4", CTX, subtitles="ES30.ass"))
