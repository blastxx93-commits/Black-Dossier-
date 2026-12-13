#!/usr/bin/env python3
"""ES31 25 autos raros de los 50 (vídeo longo). Cards noir, motion "cine". Regra: imagem = narração."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "engine"))
import aus_kit as A
from aus_kit import P, photo, stat, say, cta, title, ch, rank

K = ["biscuter", "fulda", "kr200", "heinkel", "velorex", "inter", "scootacar", "jolly", "metro", "darrin", "bullet",
     "italia", "sahara", "tatra603", "ds", "z102", "justi", "jet1", "turbina", "bisiluro", "lesabre", "gilda",
     "fxatmos", "cyclone", "firebird"]
PHOTOS = {k: ["m_" + k] for k in K}
PHOTOS["micro"] = []
CLIPS = json.load(open(os.path.join(HERE, "clips.json")))
GENERIC = CLIPS.pop("_generic", [])
FALLBACK = {k: [] for k in PHOTOS}
FALLBACK.update({"micro": ["heinkel", "fulda", "metro", "velorex", "scootacar", "bullet", "darrin"],
                 "future": [], "inter": ["micro"]})
PHOTOS["future"] = []
FALLBACK["future"] = ["gilda", "turbina", "lesabre", "cyclone", "jet1", "darrin", "ds"]
RES = ["m_biscuter/3", "m_fulda/10", "m_kr200/6", "m_heinkel/1", "m_velorex/1", "m_scootacar/3", "m_jolly/12",
       "m_metro/3", "m_darrin/10", "m_bullet/3", "m_italia/7", "m_sahara/1", "m_tatra603/1", "m_ds/10", "m_z102/10",
       "m_justi/5", "m_jet1/4", "m_turbina/1", "m_bisiluro/3", "m_lesabre/1", "m_gilda/1", "m_fxatmos/1",
       "m_cyclone/1", "m_firebird/10"]
A.setup(sys.argv[1], os.path.join(HERE, "skip.json"), PHOTOS, CLIPS, GENERIC, FALLBACK, [], reserved=RES)
A.THEME = "race"; A.CARDS = "noir"; A.MOTION = "cine"; A.CLIP_TARGET = 0.0; A.MAX_HOLD, A.KEEP = 20.0, 14.0
A.ARCHIVE_OK = True; A.STRICT_POOLS = True; A.SPLIT_BY_SUBJECT = True
chapters = []

def entry(c, anchor, num, name, k, n, tag, rest):
    c.at(anchor, rank(num, name, "m_" + k, n, tag=tag))
    for a in rest:
        c.at(a, P(k))

c = ch("ch00_hook", 0.6)
c.at(0, P("biscuter"))
c.at("Un auto con dos motores", P("sahara"))
c.at("Un auto que tenía un radar", P("cyclone"))
c.at("Y un auto con motor de avión", P("firebird"))
c.at("Los años cincuenta fueron", P("micro"))
c.at("Y al otro lado del océano", P("future"))
c.at("Hoy vas a conocer veinticinco", title("25 autos extraños", "de los años cincuenta", "1950 – 1959", "future"))
c.at("Empezamos con el número veinticinco", P("micro"))
chapters.append(c)

c = ch("ch01")
entry(c, "Número veinticinco", "25", "Biscúter", "biscuter", 3, "España · 1953", ["El Biscúter era tan sencillo"])
c.at("Pesaba tan poco que", say("Se aparcaba levantándolo a mano", "a mano", 110))
c.at("Y según las fuentes, se fabricaron entre", stat("10.000 – 12.000", "Biscúter fabricados en Barcelona", "según las fuentes", count=False))
entry(c, "Número veinticuatro", "24", "Fuldamobil", "fulda", 10, "Alemania · 1950", ["En Alemania, en mil novecientos cincuenta", "Y aunque parezca mentira"])
entry(c, "Número veintitrés", "23", "Messerschmitt KR200", "kr200", 6, "Alemania · 1955", ["¿Un auto fabricado por una empresa", "Así nació este pequeño", "Y para entrar, no había puertas", "Y según cuentan, para ir marcha atrás"])
entry(c, "Número veintidós", "22", "Heinkel Kabine", "heinkel", 1, "Alemania · 1956", ["Y si Messerschmitt hacía autos", "Como en otros microcoches", "Era pequeño, económico"])
entry(c, "Número veintiuno", "21", "Velorex", "velorex", 1, "Checoslovaquia", ["Viajamos a Checoslovaquia", "Era barato, fácil de reparar"])
chapters.append(c)

c = ch("ch02")
c.at(0, say("¿Desde dónde nos estás viendo?", "VIENDO", 120))
c.at("Y si todavía no estás suscrito", cta("Suscríbete", "historias de autos clásicos", tv=True))
c.at("Y quédate, porque todavía faltan", P("future"))
c.at("Número veinte", say("Nº 20 · Inter 175", "Inter 175", 120))
c.at("Este microcoche francés", say("Ruedas delanteras plegables", "plegables", 110))
c.at("Así, el auto se volvía", P("micro"))
entry(c, "Número diecinueve", "19", "Scootacar", "scootacar", 3, "Inglaterra · 1957", ["En Inglaterra, una empresa", "Era tan alto y tan estrecho"])
entry(c, "Número dieciocho", "18", "Fiat 600 Jolly", "jolly", 12, "Italia · Ghia", ["Este es probablemente", "Según las fuentes, algunos de sus dueños"])
entry(c, "Número diecisiete", "17", "Nash Metropolitan", "metro", 3, "EE. UU. · Inglaterra", ["Un auto norteamericano", "El Metropolitan era diminuto"])
c.at("Pero según las fuentes, se vendieron", stat("≈95.000", "Nash Metropolitan vendidos", "según las fuentes", count=False))
entry(c, "Número dieciséis", "16", "Kaiser Darrin", "darrin", 10, "EE. UU. · 1953", ["Y este tiene las puertas", "Su diseñador, Howard Darrin"])
chapters.append(c)

c = ch("ch03")
entry(c, "Número quince", "15", "Studebaker «nariz de bala»", "bullet", 3, "EE. UU. · 1950", ["En mil novecientos cincuenta, la marca", "La gente lo llamó"])
entry(c, "Número catorce", "14", "Hudson Italia", "italia", 7, "EE. UU. · Italia", ["Un auto norteamericano vestido", "Era bonito, era raro"])
entry(c, "Número trece", "13", "Citroën 2CV Sahara", "sahara", 1, "Francia · dos motores", ["Ya conoces el Dos Caballos", "Así nació un todoterreno"])
entry(c, "Número doce", "12", "Tatra 603", "tatra603", 1, "Checoslovaquia · 1956", ["Viajamos detrás del telón", "Según cuentan, el sonido"])
entry(c, "Número once", "11", "Citroën DS", "ds", 10, "Francia · 1955", ["Y otra vez Citroën"])
c.at("Según las fuentes, el primer día del salón", stat("≈12.000", "pedidos el primer día del Salón de París", "según las fuentes", count=False))
c.at("Su nombre, DS", P("ds"))
chapters.append(c)

c = ch("ch04")
entry(c, "Número diez", "10", "Pegaso Z-102", "z102", 10, "España · ENASA", ["Volvemos a España", "En una España que apenas tenía autos"])
c.at("Según las fuentes, se fabricaron alrededor de ochenta y seis", stat("≈86", "Pegaso Z-102 fabricados", "según las fuentes", count=False))
c.at("No era un auto para ganar dinero", P("z102"))
entry(c, "Número nueve", "9", "Justicialista Sport", "justi", 5, "Argentina · IAME", ["Y ahora, Argentina", "Era bajo, ligero"])
entry(c, "Número ocho", "8", "Rover JET1", "jet1", 4, "Inglaterra · turbina", ["¿Un auto con motor de turbina"])
c.at("Y no era solo un experimento", stat("+240 km/h", "récord para autos de turbina (1952)", "según las fuentes", count=False))
c.at("Hoy se conserva en el Museo", P("jet1"))
entry(c, "Número siete", "7", "Fiat Turbina", "turbina", 1, "Italia · 1954", ["Y en Italia, Fiat", "Según las fuentes, podía superar"])
entry(c, "Número seis", "6", "Bisiluro", "bisiluro", 3, "Italia · Le Mans 1955", ["Y este es, sin duda"])
c.at("Por eso se llamó Bisiluro", say("Bisiluro = «doble torpedo»", "doble torpedo", 110))
c.at("En mil novecientos cincuenta y cinco corrió", P("bisiluro"))
c.at("Su carrera terminó", say("Le Mans · 1955", "1955", 120))
chapters.append(c)

c = ch("ch05", 2.5)
c.at(0, say("Top 5: los autos del futuro", "FUTURO", 120))
entry(c, "Número cinco", "5", "Buick Le Sabre", "lesabre", 1, "GM · 1951", ["En mil novecientos cincuenta y uno, el jefe", "Pero lo más increíble"])
entry(c, "Número cuatro", "4", "Chrysler Ghia Gilda", "gilda", 1, "Ghia · 1955", ["Este auto es pura escultura", "Nunca se pensó para venderse"])
entry(c, "Número tres", "3", "Ford FX-Atmos", "fxatmos", 1, "Ford · 1954", ["Si el Gilda era una escultura", "El conductor iba sentado"])
entry(c, "Número dos", "2", "Cadillac Cyclone", "cyclone", 1, "Cadillac · 1959", ["Y aquí está el auto del radar", "¿Y qué había dentro"])
entry(c, "Y llegamos al número uno", "1", "GM Firebird", "firebird", 10, "General Motors · 1953 – 1958", ["En mil novecientos cincuenta y tres, General Motors"])
c.at("Se llamó Firebird", say("Firebird: el pájaro de fuego", "Firebird", 110))
c.at("Y no se quedó ahí", P("firebird"))
c.at("y el Firebird tres", say("Firebird III: sin volante", "sin volante", 110))
c.at("La idea de General Motors", P("firebird"))
c.at("Ninguno se fabricó en serie", P("firebird"))
c.at("Si te fijas, los años cincuenta", P("micro"))
c.at("Muchas de aquellas ideas", P("ds"))
c.at("Y ahora te pregunto a ti", P("micro"))
c.at("Y si has llegado hasta aquí", cta("Gracias por llegar al final", "suscríbete y déjame tu opinión", tv=True, remote=True))
chapters.append(c)

CTX = ["future", "micro", "micro", "ds", "z102", "future"]
print(A.finish(chapters, "ES31_RAROS50.mp4", CTX, subtitles="ES31.ass"))
