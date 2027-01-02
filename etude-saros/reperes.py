"""Contrôle géométrique optionnel avec pyerfa et numpy, écliptique moyenne."""
import erfa
import numpy as np
for jd, lon in [(1646664.5,33.3458239),(1656763.5,267.0355962)]:
    v = erfa.s2c(np.radians(lon), 0.)
    rotation = erfa.ecm06(2451545.,0.) @ erfa.ecm06(jd,0.).T
    print(jd, np.degrees(erfa.c2s(rotation @ v)[0]) % 360 - lon)
