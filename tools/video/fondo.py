"""Fondo animado en bucle (6 s, 1080x1920, 30 fps): césped segado que se desliza, líneas del campo
y motas doradas subiendo. Debajo de todas las escenas, para que nunca haya una imagen quieta."""
import cairocffi as cairo, math, random, subprocess, sys
W, H, FPS, SEC = 1080, 1920, 30, 6
N = FPS * SEC
def main(out):
    R = random.Random(7)
    motas = [(R.uniform(0, W), R.uniform(0, H), R.uniform(2, 6), R.choice([1, 2]), R.uniform(0, 1)) for _ in range(42)]
    base = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    p = subprocess.Popen(["ffmpeg", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
    for f in range(N):
        t = f / N
        s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
        c.set_source_rgb(0x11/255, 0x12/255, 0x14/255); c.paint()
        # franjas del césped (se desplazan exactamente un periodo por bucle)
        per = 240; off = t * 2 * per
        c.save(); c.translate(W/2, H/2); c.rotate(math.radians(-12)); c.translate(-W, -H)
        for k in range(-2, 2*H//per + 6):
            if k % 2 == 0:
                c.rectangle(-W, k*per/2*2 + off - per, 4*W, per/2); c.set_source_rgba(1, 1, 1, .022); c.fill()
        c.restore()
        # líneas del campo, muy suaves, respirando
        a = .055 + .015 * math.sin(2*math.pi*t)
        c.set_source_rgba(1, 1, 1, a); c.set_line_width(5)
        c.arc(W/2, H*.5, 230, 0, 2*math.pi); c.stroke()
        c.move_to(-20, H*.5); c.line_to(W+20, H*.5); c.stroke()
        c.arc(W/2, H*.5, 10, 0, 2*math.pi); c.fill()
        for y0, sg in ((0, 1), (H, -1)):
            c.rectangle(W/2-330, y0, 660, sg*300); c.stroke(); c.rectangle(W/2-150, y0, 300, sg*110); c.stroke()
            c.arc(W/2, y0 + sg*300, 120, 0 if sg > 0 else math.pi, math.pi if sg > 0 else 2*math.pi); c.stroke()
        # motas doradas subiendo (en bucle)
        for x, y, r, v, ph in motas:
            yy = (y - t * H * v) % H; xx = x + 18 * math.sin(2*math.pi*(t*v + ph))
            al = .10 + .12 * (0.5 + 0.5 * math.sin(2*math.pi*(t*v + ph)))
            g = cairo.RadialGradient(xx, yy, 0, xx, yy, r*3); g.add_color_stop_rgba(0, .89, .66, .02, al); g.add_color_stop_rgba(1, .89, .66, .02, 0)
            c.set_source(g); c.arc(xx, yy, r*3, 0, 2*math.pi); c.fill()
        p.stdin.write(bytes(s.get_data()))
    p.stdin.close(); p.wait()
if __name__ == "__main__": main(sys.argv[1] if len(sys.argv) > 1 else "fondo.mp4")
