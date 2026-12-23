"""Desenha a Camisa, a fonte de títulos do Code Coach.

A ideia: coach é técnico de time, então a letra é a de camisa de time, com os
cantos cortados e serifas retas. As minúsculas são maiúsculas menores.

Uso:
    pip install fonttools brotli shapely
    python scripts/gerar_fonte.py
"""
from __future__ import annotations

import math
import unicodedata
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from shapely import affinity
from shapely.geometry import LineString, Polygon, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

RAIZ = Path(__file__).resolve().parents[1]
SAIDA = RAIZ / "public" / "camisa.woff2"

CAP, X = 700, 545
FORA = 2000


def une(*formas):
    return unary_union(formas)


def tira(forma, *cortes):
    return forma.difference(une(*cortes))


def P(*pontos):
    return Polygon(pontos)


def chanfrado(x0, y0, x1, y1, corte, cantos="abcd"):
    """Retângulo com cantos cortados a 45 graus: a, b, c, d = cima-esquerda, cima-direita, baixo-direita, baixo-esquerda."""
    forma, k = box(x0, y0, x1, y1), corte
    pontas = {"a": P((x0, y1), (x0 + k, y1), (x0, y1 - k)), "b": P((x1, y1), (x1 - k, y1), (x1, y1 - k)),
              "c": P((x1, y0), (x1 - k, y0), (x1, y0 + k)), "d": P((x0, y0), (x0 + k, y0), (x0, y0 + k))}
    return tira(forma, *(pontas[c] for c in cantos))


class Time:
    """As letras de um tamanho: H é a altura, T a haste, S a altura da serifa."""

    def __init__(self, H):
        self.H = H
        self.T = 132 if H == CAP else 116
        self.S = 98 if H == CAP else 86
        self.A = 34 if H == CAP else 28  # quanto a serifa passa da haste
        self.K = 112 if H == CAP else 92  # tamanho do canto cortado
        self.W = 420 if H == CAP else 350

    def anel(self, w, y0, y1, cantos="abcd"):
        T, S, K = self.T, self.S, self.K
        return tira(chanfrado(0, y0, w, y1, K, cantos), chanfrado(T, y0 + S, w - T, y1 - S, K * 0.5, cantos))

    def haste(self, x, y0=0, y1=None):
        return box(x, y0, x + self.T, self.H if y1 is None else y1)

    def serifa(self, x, y, esquerda=True, direita=True):
        return box(x - self.A * esquerda, y, x + self.T + self.A * direita, y + self.S)

    def perna(self, x, **lados):
        return une(self.haste(x), self.serifa(x, 0, **lados), self.serifa(x, self.H - self.S, **lados))

    def barra(self, x0, y0, x1, y1, largura=None):
        """Diagonal cortada reta em cima e embaixo; largura é medida na horizontal."""
        m = (largura or self.T * 1.12) / 2
        return P((x0 - m, y0), (x0 + m, y0), (x1 + m, y1), (x1 - m, y1))

    def letras(self):
        H, T, S, A, W, K = self.H, self.T, self.S, self.A, self.W, self.K
        meio = H / 2
        g = {}
        g["O"] = self.anel(W, 0, H)
        g["Q"] = une(g["O"], P((W * .48, S * 1.9), (W * .74, S * 1.9), (W + 26, -S * .55), (W - T * .85, -S * .55)))
        g["C"] = tira(g["O"], box(W - T - 1, H * .37, FORA, H * .63))
        g["G"] = une(tira(g["O"], box(W - T - 1, meio + S * .1, FORA, H * .66)), box(W * .5, meio - S * .8, W + A * .6, meio + S * .1))
        pe = une(self.serifa(0, 0, direita=False), self.serifa(0, H - S, direita=False))
        g["D"] = une(self.anel(W, 0, H, "bc"), pe)
        cima, baixo = self.anel(W, meio - S * .45, H, "bc"), self.anel(W + 14, 0, meio + S * .45, "bc")
        g["B"] = une(cima, baixo, pe)
        panca = self.anel(W, meio - S * .75, H, "bc")
        g["P"] = une(panca, self.perna(0), box(0, 0, 1, 1))
        g["P"] = une(tira(g["P"], box(T, H - S - .1, T + A, H - S)), self.serifa(0, 0))
        g["R"] = une(panca, self.haste(0), pe, self.serifa(0, 0), self.barra(W - T * .42, 0, W * .56, meio - S * .3), box(W - T * .98, 0, W + A, S))
        ponta = S * .78
        g["E"] = une(self.haste(0), pe, box(0, H - S, W * .95, H), box(0, 0, W, S), box(0, meio - S / 2, W * .74, meio + S / 2),
                     box(W * .95 - S, H - S - ponta, W * .95, H), box(W - S, 0, W, S + ponta), box(W * .74 - S * .7, meio - S * .95, W * .74, meio + S * .95))
        g["F"] = une(self.haste(0), pe, self.serifa(0, 0), box(0, H - S, W * .97, H), box(0, meio - S / 2, W * .74, meio + S / 2),
                     box(W * .97 - S, H - S - ponta, W * .97, H), box(W * .74 - S * .7, meio - S * .95, W * .74, meio + S * .95))
        g["L"] = une(self.perna(0), box(0, 0, W * .95, S), box(W * .95 - S, 0, W * .95, S + ponta * 1.3))
        g["I"] = self.perna(0)
        vao = W - T + A * 1.4
        g["H"] = une(self.perna(0), self.perna(vao), box(0, meio - S / 2, vao, meio + S / 2))
        g["T"] = une(box(0, H - S, W + 10, H), self.haste((W + 10 - T) / 2), self.serifa((W + 10 - T) / 2, 0),
                     box(0, H - S - ponta, S, H), box(W + 10 - S, H - S - ponta, W + 10, H))
        g["U"] = une(tira(self.anel(W + A, 0, H, "cd"), box(T, H * .5, W + A - T, FORA)), self.serifa(0, H - S), self.serifa(W + A - T, H - S))
        g["J"] = une(tira(self.anel(W, 0, H, "cd"), box(-1, H * .4, W - T, FORA)), self.serifa(W - T, H - S))
        g["A"] = une(tira(chanfrado(0, 0, W + A, H, K, "ab"), chanfrado(T, -1, W + A - T, H - S, K * .5, "ab")),
                     box(0, H * .26, W + A, H * .26 + S), self.serifa(0, 0), self.serifa(W + A - T, 0))
        s0 = tira(self.anel(W, meio - S / 2, H), box(W / 2, meio + S / 2, FORA, H - S - ponta * .8))
        s1 = tira(self.anel(W, 0, meio + S / 2), box(-1, S + ponta * .8, W / 2, meio - S / 2))
        g["S"] = une(s0, s1)
        m = W + T * 0.75
        g["M"] = une(self.haste(0), self.haste(m), self.serifa(0, 0), self.serifa(m, 0), self.serifa(0, H - S, direita=False), self.serifa(m, H - S, esquerda=False),
                     P((0, H), (T * 1.1, H), ((m + T) / 2, H * .56), (m + T - T * 1.1, H), (m + T, H), ((m + T) / 2 + T * .3, H * .2), ((m + T) / 2 - T * .3, H * .2)))
        n = W - T + A * 2
        g["N"] = une(self.haste(0), self.haste(n), self.serifa(0, 0), self.serifa(0, H - S, direita=False), self.serifa(n, H - S),
                     P((0, H), (T * 1.15, H), (n + T, 0), (n - T * .15, 0)))
        g["V"] = une(self.barra(W * .5 + A / 2, 0, T * .55, H, T), self.barra(W * .5 + A / 2, 0, W + A - T * .55, H, T),
                     self.serifa(0, H - S), self.serifa(W + A - T, H - S))
        d = W * .72
        dois = [self.barra(a, 0, b, H, T * .95) for a, b in ((d * .5, T * .5), (d * .5, d), (d * 1.5, d), (d * 1.5, d * 2 - T * .5))]
        g["W"] = une(*dois, self.serifa(0, H - S), self.serifa(d * 2 - T, H - S))
        xis = [self.barra(T * .5, 0, W + A - T * .5, H, T * 1.05), self.barra(W + A - T * .5, 0, T * .5, H, T * 1.05)]
        g["X"] = une(*xis, *(self.serifa(x, y) for x in (0, W + A - T) for y in (0, H - S)))
        cx = (W + A) / 2
        g["Y"] = une(self.barra(cx, H * .4, T * .5, H, T), self.barra(cx, H * .4, W + A - T * .5, H, T), self.haste(cx - T / 2, 0, H * .45),
                     self.serifa(0, H - S), self.serifa(W + A - T, H - S), self.serifa(cx - T / 2, 0))
        g["K"] = une(self.perna(0), P((T, H * .3), (T, H * .54), (W - T * .55, H - S * .5), (W + T * .35, H - S * .5)),
                     P((W * .42, H * .5), (W * .7, H * .68), (W + T * .3, S * .5), (W - T * .75, S * .5)),
                     self.serifa(W - T * .75, 0), self.serifa(W - T * .75, H - S))
        g["Z"] = une(box(0, H - S, W, H), box(0, 0, W, S), self.barra(T * .56, 0, W - T * .56, H, T * 1.12),
                     box(0, H - S - ponta, S, H), box(W - S, 0, W, S + ponta))
        return g

    def numeros(self):
        H, T, S, W = self.H, self.T, self.S, self.W
        meio, ponta = H / 2, S * .8
        cima, baixo = self.anel(W, meio - S / 2, H), self.anel(W, 0, meio + S / 2)
        g = {"0": self.anel(W, 0, H)}
        g["1"] = une(self.haste(90), box(0, 0, T + 180, S), P((0, H - S * 1.9), (0, H - S * .9), (90, H), (90, H - S * 1.9)))
        g["2"] = une(tira(cima, box(-1, 0, W / 2, H - S - ponta)), tira(self.anel(W, 0, meio + S / 2, "a"), box(W / 2, S, FORA, meio - S / 2)), box(W - S, 0, W, S + ponta * .6))
        g["3"] = une(tira(cima, box(-1, 0, W / 2 - 40, H - S - ponta)), tira(baixo, box(-1, S + ponta, W / 2 - 40, FORA)))
        g["4"] = une(self.haste(W - T - 20), box(0, H * .24, W + 20, H * .24 + S), P((0, H * .24), (0, H * .24 + S * 1.25), (W - T - 30, H), (W - 20, H), (W - 20, H - 60), (T * 1.05, H * .24 + S * .9)), self.serifa(W - T - 20, 0))
        g["5"] = une(box(0, H - S, W - 10, H), self.haste(0, meio - S / 2, H), tira(self.anel(W, 0, meio + S * .8, "bcd"), box(-1, S + ponta, W / 2, meio - S * .2)))
        g["6"] = une(tira(self.anel(W, 0, H), box(W / 2, meio, FORA, H - S - ponta)), self.anel(W, 0, meio + S / 2, "bcd"))
        g["7"] = une(box(0, H - S, W, H), box(0, H - S - ponta, S, H), self.barra(W * .4, 0, W - T * .56, H, T * 1.12))
        g["8"] = une(cima, baixo)
        g["9"] = affinity.rotate(g["6"], 180, origin=(W / 2, meio))
        return g


def sinais():
    p, T, S = 136, 132, 98
    virgula = P((0, p), (p, p), (p, 10), (70, -110), (0, -110), (30, 0), (0, 0))
    g = {".": box(0, 0, p, p), ",": virgula, ":": une(box(0, 0, p, p), box(0, 300, p, 300 + p)), ";": une(virgula, box(0, 300, p, 300 + p))}
    g["!"] = une(box(0, 0, p, p), box(0, p + 60, p, CAP))
    g["?"] = une(box(130, 0, 130 + p, p), tira(tira(chanfrado(0, 330, 400, CAP, 105, "abc"), chanfrado(T, 330 + S, 400 - T, CAP - S, 50, "abc")), box(-1, 0, 130, 500)), box(130, p + 60, 130 + p, 420))
    g["-"], g["–"], g["—"] = box(0, 240, 240, 340), box(0, 240, 400, 340), box(0, 240, 680, 340)
    g["/"] = P((0, -60), (130, -60), (360, CAP + 40), (230, CAP + 40))
    g["("] = tira(chanfrado(0, -130, 300, 780, 130, "ad"), chanfrado(T, -40, FORA, 690, 80, "ad"), box(230, -200, FORA, 900))
    g[")"] = affinity.scale(g["("], -1, 1, origin=(115, 0))
    g["’"] = P((0, CAP), (110, CAP), (110, 590), (60, 470), (0, 470), (28, 590), (0, 590))
    g["‘"] = affinity.rotate(g["’"], 180, origin=(55, 585))
    g["”"], g["“"] = (une(a, affinity.translate(a, 160)) for a in (g["’"], g["‘"]))
    g["'"], g['"'] = box(0, 470, 110, CAP), une(box(0, 470, 110, CAP), box(160, 470, 270, CAP))
    # O sustenido do C#
    g["#"] = une(P((70, 0), (180, 0), (260, CAP), (150, CAP)), P((280, 0), (390, 0), (470, CAP), (360, CAP)), box(0, 180, 500, 275), box(30, 425, 530, 520))
    aro = tira(chanfrado(0, 0, 240, 310, 70), chanfrado(80, 80, 160, 230, 26))
    g["%"] = une(affinity.translate(aro, 0, CAP - 310), affinity.translate(aro, 360, 0), P((130, 0), (225, 0), (470, CAP), (375, CAP)))
    g["+"], g["="] = une(box(0, 240, 400, 340), box(150, 90, 250, 490)), une(box(0, 150, 380, 250), box(0, 330, 380, 430))
    return g


ACENTOS = {
    "agudo": P((0, 0), (105, 0), (215, 135), (85, 135)),
    "grave": P((215, 0), (110, 0), (0, 135), (130, 135)),
    "circunflexo": P((0, 0), (105, 0), (160, 60), (215, 0), (320, 0), (215, 135), (105, 135)),
    "til": P((0, 0), (90, 0), (125, 45), (200, 5), (240, 5), (310, 95), (220, 95), (185, 55), (110, 100), (75, 100)),
    "trema": une(box(0, 0, 105, 110), box(175, 0, 280, 110)),
}
ACENTUADAS = {"áéíóú": "agudo", "àèìòù": "grave", "âêîôû": "circunflexo", "ãõñ": "til", "äëïöü": "trema"}


def contornos(forma):
    pen = TTGlyphPen(None)
    for poligono in getattr(forma, "geoms", [forma]):
        if not isinstance(poligono, Polygon) or poligono.area < 60:
            continue
        poligono = orient(poligono.simplify(0.7), -1)
        for anel in [poligono.exterior, *poligono.interiors]:
            pontos = [(round(x), round(y)) for x, y in anel.coords[:-1]]
            pen.moveTo(pontos[0])
            for p in pontos[1:]:
                pen.lineTo(p)
            pen.closePath()
    return pen.glyph()


def gravar(nome, descricao, formas, lado, espaco, kern, x, cap):
    """formas: caractere -> desenho. lado(ch) -> folga à esquerda e à direita."""
    nomes = {ch: f"uni{ord(ch):04X}" for ch in formas}
    vazio = TTGlyphPen(None).glyph()
    glifos, metricas = {".notdef": vazio, "space": vazio}, {".notdef": (400, 0), "space": (espaco, 0)}
    for ch, forma in formas.items():
        x0, _, x1, _ = forma.bounds
        esquerda, direita = lado(ch)
        glifos[nomes[ch]] = contornos(affinity.translate(forma, esquerda - x0))
        metricas[nomes[ch]] = (round(x1 - x0 + esquerda + direita), round(esquerda))
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(list(glifos))
    fb.setupCharacterMap({32: "space", 160: "space", **{ord(ch): n for ch, n in nomes.items()}})
    fb.setupGlyf(glifos)
    fb.setupHorizontalMetrics(metricas)
    fb.setupHorizontalHeader(ascent=960, descent=-240)
    fb.setupNameTable({"familyName": nome, "styleName": "Bold", "uniqueFontIdentifier": f"{nome} Bold 1.0", "fullName": f"{nome} Bold",
                       "psName": f"{nome}-Bold", "version": "Version 1.0", "designer": "Gabriel Arcanjo", "description": descricao})
    fb.setupOS2(sTypoAscender=960, sTypoDescender=-240, sTypoLineGap=0, usWinAscent=960, usWinDescent=240, usWeightClass=700,
                sxHeight=x, sCapHeight=cap, fsSelection=0x20)
    fb.updateHead(macStyle=1)
    fb.setupPost()
    pares = "\n".join(f"  pos {nomes[a]} {nomes[b]} {v};" for (as_, bs), v in kern.items() for a in as_ for b in bs)
    fb.addOpenTypeFeatures(f"feature kern {{\n{pares}\n}} kern;")
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    fb.font.flavor = "woff2"
    fb.font.save(SAIDA)
    print(f"{SAIDA.relative_to(RAIZ)}: {SAIDA.stat().st_size / 1024:.1f} KB, {len(formas)} letras e sinais")


def main() -> None:
    grande, pequeno = Time(CAP), Time(X)
    base = {**grande.letras(), **{ch.lower(): forma for ch, forma in pequeno.letras().items()}, **grande.numeros(), **sinais()}
    base["$"] = une(base["S"], box(165, -80, 255, CAP + 80).difference(box(0, 0, 420, CAP)))
    for letras, acento in ACENTUADAS.items():
        marca = ACENTOS[acento]
        for ch in letras + letras.upper():
            corpo = base[unicodedata.normalize("NFD", ch)[0]]
            meio, centro = (corpo.bounds[0] + corpo.bounds[2]) / 2, (marca.bounds[0] + marca.bounds[2]) / 2
            base[ch] = une(corpo, affinity.translate(marca, meio - centro, (CAP if ch.isupper() else X) + 48))
    for ch, letra in (("ç", "c"), ("Ç", "C")):
        meio = base[letra].bounds[2] / 2
        base[ch] = une(base[letra], P((meio - 40, 10), (meio + 50, 10), (meio + 90, -80), (meio + 60, -170), (meio - 80, -170), (meio - 80, -100), (meio - 10, -90)))
    lado = lambda ch: (22, 22) if ch.upper() in "VWXYATLKRF7/" else (34, 34)
    kern = {("LFPTVYlfptvy", ".,"): -70, ("LAla", "TVYtvy"): -36, ("TVYtvy", "Aaãáâ"): -36}
    gravar("Camisa", "Fonte de titulos do Code Coach.", base, lado, 230, kern, X, CAP)


if __name__ == "__main__":
    main()
