import re
def strip_markup(s):
    s = re.sub(r"<ref[^>]*/>", "", s); s = re.sub(r"<ref[^>]*>.*?</ref>", "", s, flags=re.S)
    s = re.sub(r"\{\{(?:efn|refn|sfn|nbsp|ref label|#tag:ref)[^{}]*(\{\{[^{}]*\}\}[^{}]*)*\}\}", "", s, flags=re.I)
    s = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", s)
    s = re.sub(r"'''?", "", s); s = re.sub(r"<[^>]+>", "", s)
    return s.strip()
def notes(s):
    return " ".join(re.findall(r"\{\{(?:efn|refn)[^{}]*(?:\{\{[^{}]*\}\}[^{}]*)*\}\}", s, flags=re.I))
def split_cells(line):
    """'| a || b' o '! a !! b' -> celdas crudas (respetando [[...|...]] y {{...|...}})"""
    body = line[1:]; parts=[]; cur=""; depth=0; i=0
    while i < len(body):
        two = body[i:i+2]
        if two in ("[[", "{{"): depth+=1; cur+=two; i+=2; continue
        if two in ("]]", "}}"): depth=max(0,depth-1); cur+=two; i+=2; continue
        if depth==0 and two in ("||", "!!"): parts.append(cur); cur=""; i+=2; continue
        cur+=body[i]; i+=1
    parts.append(cur); return parts
def cell_attrs(c):
    """separa 'rowspan="2" | texto' -> (attrs, texto)"""
    depth=0
    for i,ch in enumerate(c):
        if c[i:i+2] in ("[[","{{"): depth+=1
        elif c[i:i+2] in ("]]","}}"): depth-=1
        elif ch=="|" and depth==0 and c[i:i+2]!="||":
            a=c[:i]
            if re.search(r"(rowspan|colspan|style|class|align|scope)\s*=", a): return a, c[i+1:]
            return "", c
    return "", c
def parse_tables(txt):
    """devuelve lista de tablas; cada tabla = lista de filas; cada fila = lista de (texto_crudo, es_cabecera)"""
    tables=[]; stack=[]
    lines = txt.split("\n")
    for ln in lines:
        s = ln.strip()
        if s.startswith("{|"): stack.append({"rows":[], "cur":None, "pend":{}}); continue
        if not stack: continue
        T = stack[-1]
        if s.startswith("|}"):
            if T["cur"] is not None: T["rows"].append(T["cur"])
            tables.append(expand(T["rows"])); stack.pop(); continue
        if s.startswith("|-"):
            if T["cur"] is not None: T["rows"].append(T["cur"])
            T["cur"]=[]; continue
        if s.startswith("|+"): continue
        if s.startswith("|") or s.startswith("!"):
            if T["cur"] is None: T["cur"]=[]
            hdr = s.startswith("!")
            for c in split_cells(s):
                a,t = cell_attrs(c)
                rs = int((re.search(r'rowspan\s*=\s*"?(\d+)', a) or [0,1])[1]); cs = int((re.search(r'colspan\s*=\s*"?(\d+)', a) or [0,1])[1])
                T["cur"].append({"t":t.strip(), "h":hdr, "rs":rs, "cs":cs})
        elif T["cur"] and s:
            T["cur"][-1]["t"] += "\n"+s
    return tables
def expand(rows):
    grid=[]; carry={}
    for r in rows:
        out=[]; col=0; it=iter(r)
        cells=list(r); k=0
        while k < len(cells) or col in carry:
            if col in carry:
                c,left = carry[col]; out.append(c)
                if left>1: carry[col]=(c,left-1)
                else: del carry[col]
                col+=1; continue
            c=cells[k]; k+=1
            for j in range(c["cs"]):
                cc={"t":c["t"],"h":c["h"]}
                out.append(cc)
                if c["rs"]>1: carry[col]=(cc,c["rs"]-1)
                col+=1
        grid.append(out)
    return grid
def num(s):
    t = strip_markup(s).replace(",", "").strip()
    m = re.match(r"^-?\d+$", t)
    return int(t) if m else None
