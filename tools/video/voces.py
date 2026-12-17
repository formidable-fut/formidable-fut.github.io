"""Muestras de voces: un mp3 con cada voz diciendo su número y un trozo del vídeo."""
import asyncio, edge_tts, subprocess, sys
V = ["es-ES-AlvaroNeural","es-ES-ElviraNeural","es-ES-XimenaNeural","es-MX-JorgeNeural","es-MX-DaliaNeural","es-AR-TomasNeural","es-CO-GonzaloNeural",
     "en-US-AndrewMultilingualNeural","en-US-BrianMultilingualNeural","en-US-AvaMultilingualNeural","en-US-EmmaMultilingualNeural","fr-FR-RemyMultilingualNeural","de-DE-FlorianMultilingualNeural","it-IT-GiuseppeMultilingualNeural"]
T = "Voz {n}. Si fallas una, deja el fútbol. ¿Quién ha jugado en el Áston Vila y en el Niucásel? ¡Podía ser Milner!"
async def main():
    ok = {v.name if hasattr(v,'name') else v["ShortName"] for v in []}
    voces = {v["ShortName"] for v in await edge_tts.list_voices()}
    files = []
    for n, v in enumerate([v for v in V if v in voces], 1):
        f = f"v{n:02d}.mp3"; await edge_tts.Communicate(T.format(n=n), v, rate="+10%").save(f); files.append(f); print(n, v)
    open("l.txt", "w").writelines(f"file '{f}'\n" for f in files)
    subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i","l.txt","-c:a","libmp3lame","-b:a","128k",sys.argv[1]], check=True)
asyncio.run(main())
