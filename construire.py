#!/usr/bin/env python3
"""Assemble index.html : intègre les portraits (img/*.jpg) dans la feuille de style
de index.template.html, pour que la page soit autonome et fonctionne hors connexion.
Usage : python3 -I construire.py"""
import base64, os, sys

ici = os.path.dirname(os.path.abspath(__file__))
modele = open(os.path.join(ici, "index.template.html"), encoding="utf-8").read()
dossier = os.path.join(ici, "img")

css = []
for nom in sorted(os.listdir(dossier)):
    if nom.endswith(".jpg"):
        b64 = base64.b64encode(open(os.path.join(dossier, nom), "rb").read()).decode()
        css.append(".p-%s{--i:url(data:image/jpeg;base64,%s);background-image:var(--i)}" % (nom[:-4], b64))

assert modele.count("/*IMAGES*/") == 1
sortie = modele.replace("/*IMAGES*/", "\n".join(css))
open(os.path.join(ici, "index.html"), "w", encoding="utf-8").write(sortie)
print("index.html : %d Ko, %d portraits intégrés" % (len(sortie.encode()) // 1024, len(css)))
