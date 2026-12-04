"""Soft roots and mycelium page edge for the guides (deterministic, hand-drawn feel)."""
import math, random, sys
random.seed(11)
W, H = 240, 1100
paths = []
def root(x, y, ang, length, width, depth, colour):
    pts = [(x, y)]; a = ang
    steps = int(length / 14)
    for i in range(steps):
        a += random.uniform(-0.18, 0.18) + (math.pi / 2 - a) * 0.06  # gentle pull downward
        x += math.cos(a) * 14; y += math.sin(a) * 14
        if x < 30 or x > W - 30: a = math.pi - a + random.uniform(-.2, .2); x = max(30, min(W - 30, x))
        pts.append((x, y))
        if depth > 0 and i > 2 and random.random() < 0.075:
            side = random.choice([-1, 1])
            root(x, y, a + side * random.uniform(0.6, 1.1), length * random.uniform(0.32, 0.5), max(0.7, width * 0.55), depth - 1, colour)
    d = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
    for (ax, ay), (bx, by) in zip(pts[1:], pts[2:]):  # smooth curve through midpoints
        d += f' Q{ax:.1f} {ay:.1f} {(ax + bx) / 2:.1f} {(ay + by) / 2:.1f}'
    paths.append((d, width, colour, depth))
# a soft tuft of soil at the top, then three intertwined roots
root(120, 40, math.pi / 2, 1000, 4.6, 2, '#8a6446')
root(108, 56, math.pi / 2 + 0.3, 640, 2.8, 1, '#9a7454')
root(132, 56, math.pi / 2 - 0.3, 700, 2.6, 1, '#9a7454')
# fine mycelium threads with tiny nodes
myc = []
for _ in range(22):
    x, y = random.uniform(20, W - 20), random.uniform(80, H - 40)
    d = f'M{x:.1f} {y:.1f}'
    for _ in range(random.randint(3, 6)):
        x += random.uniform(-22, 22); y += random.uniform(-6, 26)
        d += f' Q{x + random.uniform(-10, 10):.1f} {y - 8:.1f} {x:.1f} {y:.1f}'
    myc.append((d, x, y))
out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" aria-hidden="true">',
       '<defs><filter id="r" x="-10%" y="-2%" width="120%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>',
       '<linearGradient id="fade" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".82" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>',
       f'<mask id="m"><rect width="{W}" height="{H}" fill="url(#fade)"/></mask></defs>',
       '<g mask="url(#m)" filter="url(#r)" fill="none" stroke-linecap="round" stroke-linejoin="round">']
for d, _, _ in myc: out.append(f'<path d="{d}" stroke="#c4ad8a" stroke-width=".9" opacity=".55"/>')
for _, x, y in myc: out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="1.6" fill="#c99a4a" stroke="none" opacity=".55"/>')
for d, w, c, depth in sorted(paths, key=lambda p: p[1]):
    out.append(f'<path d="{d}" stroke="{c}" stroke-width="{w:.2f}" opacity="{0.55 + 0.1 * depth:.2f}"/>')
out.append('</g></svg>')
open(sys.argv[1], 'w').write('\n'.join(out))
print('ok', len(paths), 'roots')
