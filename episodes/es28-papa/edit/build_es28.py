#!/usr/bin/env python3
"""ES28 Autos de tu papá. Race template, cards noir. Regra: imagem = narração."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "engine"))
import aus_kit as A
from aus_kit import P, photo, stat, say, cta, title, ch, rank

PHOTOS = {"simca": ["m_simca"], "s127": ["m_seat127"], "d1500": ["m_dodge1500"], "torino": ["m_torino"],
          "falcon": ["m_falcon"], "r12": ["m_r12"], "opala": ["m_opala"], "datsun": ["m_datsun"],
          "r4": ["m_r4"], "f147": ["m_fiat147"], "bras": ["m_brasilia"], "meet": ["m_meet"]}
CLIPS = json.load(open(os.path.join(HERE, "clips.json")))
GENERIC = CLIPS.pop("_generic", [])
FALLBACK = {k: [] for k in PHOTOS}
FALLBACK.update({"meet": ["r12", "falcon", "opala", "simca", "s127", "torino", "datsun", "d1500"]})
RES = ["m_simca/3", "m_seat127/1", "m_dodge1500/9", "m_torino/2", "m_falcon/3", "m_r12/3", "m_opala/1", "m_datsun/9", "m_r4/9", "m_fiat147/3", "m_brasilia/3"]
A.setup(sys.argv[1], os.path.join(HERE, "skip.json"), PHOTOS, CLIPS, GENERIC, FALLBACK, [], reserved=RES)
A.THEME = "race"; A.CARDS = "noir"; A.CLIP_TARGET = 0.0; A.MAX_HOLD, A.KEEP = 14.0, 10.0
A.ARCHIVE_OK = True; A.STRICT_POOLS = True; A.SPLIT_BY_SUBJECT = True
chapters = []

c = ch("ch00_hook", 0.6)
c.at(0, P("r12"))
c.at("El olor del asiento", P("falcon"))
c.at("Los viajes de vacaciones", P("opala"))
c.at("Ese auto ya no se fabrica", P("simca"))
c.at("Hoy vas a conocer ocho autos", title("8 autos de tu papá", "que ya no existen", "1960 – 1990", "torino"))
c.at("Autos argentinos", P("datsun"))
c.at("Y prepárate", P("s127"))
chapters.append(c)

c = ch("ch01")
c.at(0, rank("8", "Simca 1000", "m_simca", 3, tag="España"))
c.at("A principios de los años sesenta", P("simca"))
c.at("En España se convirtió", P("simca"))
c.at("Pero la marca Simca", P("simca"))
c.at("Número siete", rank("7", "SEAT 127", "m_seat127", 1, tag="España"))
c.at("Si tu papá era español", P("s127"))
c.at("El ciento veintisiete se convirtió", P("s127"))
c.at("Según las fuentes, SEAT fabricó", stat("+1 millón", "SEAT 127 fabricados", "según las fuentes", count=False))
c.at("La marca SEAT sigue", P("s127"))
chapters.append(c)

c = ch("ch02")
c.at(0, say("¿Desde dónde nos estás viendo?", "VIENDO", 120))
c.at("Y si todavía no estás suscrito", cta("Suscríbete", "historias de autos clásicos", tv=True))
c.at("Número seis", rank("6", "Dodge 1500", "m_dodge1500", 9, tag="Argentina"))
c.at("En los años setenta, la filial", P("d1500"))
c.at("Era sencillo, robusto", P("d1500"))
c.at("Y aquí viene lo curioso", P("d1500"))
c.at("Número cinco", rank("5", "IKA Torino", "m_torino", 2, tag="Argentina"))
c.at("Si hay un auto que los argentinos", P("torino"))
c.at("Y el Torino tiene una historia", P("torino"))
c.at("Y uno de los Torino terminó", stat("84 horas", "Marathon de la Route, Nürburgring 1969", "según las fuentes", count=False))
c.at("Para Argentina, aquello", P("torino"))
c.at("El Torino se fabricó", P("torino"))
chapters.append(c)

c = ch("ch03")
c.at(0, rank("4", "Ford Falcon", "m_falcon", 3, tag="Argentina"))
c.at("El Falcon nació en Estados Unidos", P("falcon"))
c.at("Casi treinta años", stat("1962 – 1991", "Ford Falcon fabricado en Argentina", "según las fuentes", count=False))
c.at("Para millones de familias argentinas", P("falcon"))
c.at("Con los años, el Falcon", P("falcon"))
c.at("Cuando el Falcon dejó", P("falcon"))
c.at("Número tres", rank("3", "Renault 12", "m_r12", 3, tag="España · Latinoamérica"))
c.at("Este auto tiene algo especial", P("r12"))
c.at("El Renault doce era el auto familiar", P("r12"))
c.at("Y su vida fue larguísima", P("r12"))
chapters.append(c)

c = ch("ch04")
c.at(0, rank("2", "Chevrolet Opala", "m_opala", 1, tag="Brasil"))
c.at("Nos vamos a Brasil", P("opala"))
c.at("El Opala fue el auto", P("opala"))
c.at("Y había algo que todo brasileño", P("opala"))
c.at("Según las fuentes, se fabricó hasta", stat("≈1 millón", "Chevrolet Opala fabricados", "según las fuentes", count=False))
c.at("Hoy, Chevrolet sigue", P("opala"))
c.at("Y llegamos al número uno", rank("1", "Datsun", "m_datsun", 9, tag="México"))
c.at("En México, la palabra Datsun", P("datsun"))
c.at("Eran autos japoneses", P("datsun"))
c.at("Y de aquella fábrica mexicana", P("datsun"))
c.at("Pero en los años ochenta", P("datsun"))
chapters.append(c)

c = ch("ch05", 2.5)
c.at(0, P("meet"))
c.at("El primero es el Renault cuatro", photo("m_r4", 9, "in", cap="Renault 4"))
c.at("Su palanca de cambios", P("r4"))
c.at("El segundo es el Fiat", photo("m_fiat147", 3, "in", cap="Fiat 147"))
c.at("Pero lo más curioso", P("f147"))
c.at("Y el tercero es el Volkswagen Brasilia", photo("m_brasilia", 3, "in", cap="Volkswagen Brasilia"))
c.at("Si te fijas, los ocho autos", P("s127"))
c.at("Y por eso, cuando desaparecen", P("r12"))
c.at("Muchos de estos autos desaparecieron", P("simca"))
c.at("Hoy, muchos de estos autos", P("meet"))
c.at("Y hay un dato que sorprende", P("torino"))
c.at("Un Torino o un Opala", P("opala"))
c.at("Y ahora te pregunto a ti", P("falcon"))
c.at("Y si has llegado hasta aquí", cta("Gracias por llegar al final", "suscríbete y déjame tu opinión", tv=True, remote=True))
chapters.append(c)

CTX = ["r12", "simca", "torino", "r12", "datsun", "meet"]
print(A.finish(chapters, "ES28_PAPA.mp4", CTX, subtitles="ES28.ass"))
