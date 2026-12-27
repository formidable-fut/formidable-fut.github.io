"""Voces de un guion: python3 hablar.py guion.json carpeta → un mp3 por línea y tiempos.json con el momento de cada palabra."""
import asyncio, edge_tts, json, sys, os
async def main(g, out):
    G = json.load(open(g, encoding="utf8")); os.makedirs(out, exist_ok=True); T = {}
    for k, q, txt in G["lineas"]:
        v = G[q]; ws = []
        for intento in range(4):
            try:
                ws = []; c = edge_tts.Communicate(txt, v["voz"], rate=v.get("rate", "+0%"), pitch=v.get("pitch", "+0Hz"), boundary="WordBoundary")
                with open(f"{out}/{k}.mp3", "wb") as f:
                    async for x in c.stream():
                        if x["type"] == "audio": f.write(x["data"])
                        elif x["type"] == "WordBoundary": ws.append([x["text"], x["offset"]/1e7, x["duration"]/1e7])
                break
            except Exception as e: print(k, e); await asyncio.sleep(3)
        T[k] = ws; print(k, len(ws))
    json.dump(T, open(f"{out}/tiempos.json", "w"), ensure_ascii=False)
asyncio.run(main(*sys.argv[1:3]))
