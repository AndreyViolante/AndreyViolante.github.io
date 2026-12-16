"""Gera index.html (português) e en/index.html (inglês) a partir de src/.

No modelo, cada texto traz os dois idiomas lado a lado: {{Português||English}}.
{{> arquivo.svg}} inclui um arquivo de src/.

    python build.py            gera as páginas
    python build.py --check    confere se as páginas estão em dia e se os links internos existem
"""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
SRC = RAIZ / "src"
SAIDAS = [RAIZ / "index.html", RAIZ / "en" / "index.html"]
AVISO = "<!-- Arquivo gerado por build.py. Edite src/pagina.html. -->\n"


def montar():
    modelo = (SRC / "pagina.html").read_text(encoding="utf-8")
    modelo = re.sub(r"\{\{> (\S+)\}\}", lambda m: (SRC / m[1]).read_text(encoding="utf-8").rstrip(), modelo)
    paginas = []
    for idioma in (0, 1):
        def escolher(m):
            partes = m[1].split("||")
            if len(partes) != 2 or not partes[1].strip() or (not partes[0].strip() and partes[1] != "en/"):
                raise SystemExit(f"Texto sem os dois idiomas: {m[0][:120]}")
            return partes[idioma]
        pagina = re.sub(r"\{\{(.*?)\}\}", escolher, modelo, flags=re.S)
        if "{{" in pagina or "||" in pagina:
            raise SystemExit("Sobrou marcação de idioma na página gerada.")
        doctype, resto = pagina.split("\n", 1)
        paginas.append(doctype + "\n" + AVISO + resto)
    return paginas


class Leitor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.links, self.erros = [], [], []
        self.em_jsonld, self.jsonld = False, ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.append(a["id"])
        self.links += [a[k] for k in ("href", "src") if a.get(k)]
        if tag == "img" and not {"alt", "width", "height"} <= a.keys():
            self.erros.append(f"imagem sem alt, width ou height: {a.get('src')}")
        self.em_jsonld = tag == "script" and a.get("type") == "application/ld+json"

    def handle_data(self, data):
        if self.em_jsonld:
            self.jsonld += data


def conferir(nome, html):
    leitor = Leitor()
    leitor.feed(html)
    erros = leitor.erros + [f"id repetido: {i}" for i in set(leitor.ids) if leitor.ids.count(i) > 1]
    json.loads(leitor.jsonld)
    for link in leitor.links:
        if link.startswith("#") and link[1:] not in leitor.ids:
            erros.append(f"âncora inexistente: {link}")
        elif link.startswith("/"):
            alvo = RAIZ / link.lstrip("/")
            if not (alvo / "index.html" if link.endswith("/") else alvo).is_file():
                erros.append(f"arquivo inexistente: {link}")
    return [f"{nome}: {e}" for e in erros]


def main():
    erros = []
    for destino, html in zip(SAIDAS, montar()):
        nome = destino.relative_to(RAIZ).as_posix()
        erros += conferir(nome, html)
        if "--check" in sys.argv:
            if not destino.is_file() or destino.read_text(encoding="utf-8") != html:
                erros.append(f"{nome}: desatualizado, rode python build.py")
        else:
            destino.write_text(html, encoding="utf-8", newline="\n")
    if erros:
        raise SystemExit("\n".join(erros))
    print("Páginas conferidas." if "--check" in sys.argv else "Páginas geradas.")


if __name__ == "__main__":
    main()
