"""Convierte el data.json oficial de GGG (poe2-skilltree-export) en js/datos-arbol.js.

Uso: python generar-arbol.py ruta/1.0.1.json ruta/js/datos-arbol.js

La versión del parche es el nombre del archivo. Solo guarda geometría, nombres y qué
pasivas mencionan esbirros. No copia arte.
"""
import json
import re
import sys
from collections import deque
from pathlib import Path

ESBIRRO = re.compile(r"\bMinions?\b|\bUndead\b|\bSpectres?\b", re.I)
COMPANERO = re.compile(r"\bCompanions?\b", re.I)


def familia(nodo):
    texto = " ".join(nodo.get("stats", []))
    if COMPANERO.search(texto):
        return 2
    return 1 if ESBIRRO.search(texto) else 0


def tamano(nodo):
    if nodo.get("isKeystone"):
        return 3
    if nodo.get("isNotable"):
        return 2
    return 1 if nodo.get("isJewelSocket") else 0


def arista(a, b, conexion, grupos):
    """Devuelve [x1, y1, x2, y2] o añade [cx, cy] si es un arco."""
    base = [round(a["x"]), round(a["y"]), round(b["x"]), round(b["y"])]
    if conexion and conexion.get("orbit") and "orbitX" in conexion:
        return base + [round(conexion["orbitX"]), round(conexion["orbitY"])]
    if a["group"] == b["group"] and a["orbit"] == b["orbit"] and a["orbit"]:
        g = grupos[str(a["group"])]
        return base + [round(g["x"]), round(g["y"])]
    return base


def recorrer(nodos, grupos, valido):
    ids = [k for k, n in nodos.items() if k != "root" and "x" in n and valido(n)]
    dentro = set(ids)
    puntos = [
        [int(k), round(nodos[k]["x"]), round(nodos[k]["y"]), tamano(nodos[k]), familia(nodos[k])]
        for k in ids
    ]
    aristas, vistas = [], set()
    for k in ids:
        conexiones = {str(c["to"]): c for c in nodos[k].get("connections", [])}
        for destino in nodos[k].get("out", []):
            par = tuple(sorted((k, destino)))
            if destino in dentro and par not in vistas:
                vistas.add(par)
                aristas.append([int(k), int(destino)] + arista(nodos[k], nodos[destino], conexiones.get(destino), grupos))
    return puntos, aristas


def cerca(inicio, familias, vecinos, pasos=15):
    """Cuántas pasivas de esbirros y de compañeros hay a esos pasos o menos de un inicio de clase."""
    lejos, cola = {inicio: 0}, deque([inicio])
    while cola:
        nodo = cola.popleft()
        if lejos[nodo] < pasos:
            for otro in vecinos.get(nodo, []):
                if otro not in lejos:
                    lejos[otro] = lejos[nodo] + 1
                    cola.append(otro)
    return [sum(familias[n] == f for n in lejos) for f in (1, 2)]


def main(origen, salida):
    datos = json.load(open(origen, encoding="utf-8"))
    nodos, grupos = datos["nodes"], datos["groups"]

    # Fuera: ascendencias, maestrías decorativas y pasivas que exigen otra ascendencia.
    puntos, aristas = recorrer(
        nodos, grupos,
        lambda n: not n.get("ascendancyId") and not n.get("isMastery") and not n.get("unlockConstraint"),
    )
    nombres = {str(p[0]): nodos[str(p[0])]["name"] for p in puntos if p[4] and p[3] > 1}

    ascendencias = {}
    for clase in datos["classes"]:
        for asc in clase["ascendancies"]:
            if not asc.get("name"):
                continue
            pts, ars = recorrer(nodos, grupos, lambda n, i=asc["id"]: n.get("ascendancyId") == i)
            if pts:
                ascendencias[asc["id"]] = {"nombre": asc["name"], "puntos": pts, "aristas": ars}

    familias, vecinos = {p[0]: p[4] for p in puntos}, {}
    for a, b, *_ in aristas:
        vecinos.setdefault(a, []).append(b)
        vecinos.setdefault(b, []).append(a)
    inicios = {}
    for k in familias:
        for i in nodos[str(k)].get("classStartIndex") or []:
            inicios[datos["classes"][i]["name"]] = [k, *cerca(k, familias, vecinos)]

    arbol = {"version": Path(origen).stem, "puntos": puntos, "aristas": aristas, "nombres": nombres, "inicios": inicios, "ascendencias": ascendencias}
    with open(salida, "w", encoding="utf-8", newline="\n") as f:
        f.write("// Generado con herramientas/generar-arbol.py. No editar a mano.\n")
        f.write("window.ARBOL = " + json.dumps(arbol, ensure_ascii=False, separators=(",", ":")) + ";\n")
    esb = sum(p[4] == 1 for p in puntos)
    com = sum(p[4] == 2 for p in puntos)
    print(len(puntos), "pasivas;", len(aristas), "conexiones;", esb, "de esbirros;", com, "de compañeros")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
