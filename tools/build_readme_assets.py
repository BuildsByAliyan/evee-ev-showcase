"""
Builds the animated SVGs used by README.md  ->  docs/readme-assets/*.svg
Run:  python3 tools/build_readme_assets.py     (needs: pillow, fonttools, brotli)
Each SVG is self-contained (font + images embedded) so it animates on GitHub, which blocks external files inside <img>.
"""
import base64, io, os, sys
from PIL import Image
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.join(os.path.dirname(__file__), '..')
OUT = os.path.join(ROOT, 'docs', 'readme-assets'); os.makedirs(OUT, exist_ok=True)
P = lambda *a: os.path.join(ROOT, *a)

def b64(data, mime): return f"data:{mime};base64," + base64.b64encode(data).decode()
def img_uri(path, width, q=78, rgba=True):
    im = Image.open(path).convert('RGBA' if rgba else 'RGB')
    if im.width > width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, 'WEBP', quality=q, method=6)
    return b64(buf.getvalue(), 'image/webp'), im.size
def font_uri(path):
    o = subset.Options(); o.flavor = 'woff2'; f = TTFont(path); s = subset.Subsetter(o)
    s.populate(unicodes=list(range(0x20, 0x7F)) + [0xB7, 0x2019, 0xA9, 0x25CF]); s.subset(f); f.flavor = 'woff2'
    buf = io.BytesIO(); f.save(buf); return b64(buf.getvalue(), 'font/woff2')

SYNE = font_uri(P('node_modules/@fontsource-variable/syne/files/syne-latin-wght-normal.woff2'))
MONO = font_uri(P('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2'))
BIKE, (BW, BH) = img_uri(P('public/images/bike/evee-red.webp'), 640, 80)
LOGO, (LW, LH) = img_uri(P('public/brand/logo.png'), 420, 90)
MODELS = [('s1-air', 'Evee S1 Air', 279000), ('s1', 'Evee S1', 209000), ('s1-3w', 'Evee S1 3W', 245000), ('gen-z', 'Evee GEN-Z', 179900),
          ('gen-z-pro', 'Evee GEN-Z Pro', 249000), ('sqube', 'Evee SQUBE', 245000), ('lx', 'Evee LX', 165000), ('mito-plus', 'Evee Mito+', 139000)]

CSS_BASE = f"""@font-face{{font-family:'SyneE';src:url({SYNE}) format('woff2');font-weight:400 800}}
@font-face{{font-family:'MonoE';src:url({MONO}) format('woff2');font-weight:500}}
text{{font-family:'SyneE','Arial Black',Arial,sans-serif}}.mono{{font-family:'MonoE',Consolas,monospace}}.body{{font-family:'Segoe UI',Helvetica,Arial,sans-serif}}
.rise{{opacity:0;animation:rise 1s cubic-bezier(.2,.7,.2,1) forwards}}@keyframes rise{{from{{opacity:0;transform:translateY(30px)}}to{{opacity:1;transform:none}}}}
.pa{{animation:pa 6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}}@keyframes pa{{0%,100%{{opacity:.65;transform:scale(1)}}50%{{opacity:1;transform:scale(1.08)}}}}"""
DEFS = """<linearGradient id="gBtn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ED1C24"/><stop offset=".6" stop-color="#d4161e"/><stop offset="1" stop-color="#F06338"/></linearGradient>
<linearGradient id="gBrand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".38" stop-color="#B81D24"/><stop offset=".68" stop-color="#ED1C24"/><stop offset="1" stop-color="#F06338"/></linearGradient>
<radialGradient id="gA" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ED1C24" stop-opacity=".55"/><stop offset="1" stop-color="#ED1C24" stop-opacity="0"/></radialGradient>
<radialGradient id="gB" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#B81D24" stop-opacity=".5"/><stop offset="1" stop-color="#B81D24" stop-opacity="0"/></radialGradient>
<filter id="b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter><filter id="b20" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20"/></filter>
<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#fff" stroke-opacity=".035"/></pattern>"""
ARROW = '<path d="M0 0h14M8 -5l6 5-6 5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'

def svg(name, w, h, css, defs, body, bg=True):
    r = f'<rect width="{w}" height="{h}" fill="#050506"/><rect width="{w}" height="{h}" fill="url(#grid)"/>' if bg else ''
    s = f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="{name}"><title>{name}</title><defs>{DEFS}{defs}<style>{CSS_BASE}{css}</style></defs>{r}{body}</svg>'
    open(os.path.join(OUT, name + '.svg'), 'w').write(s); print(f'{name}.svg {len(s)//1024} KB')

def hero():
    css = """.d1{animation-delay:.2s}.d2{animation-delay:.45s}.d3{animation-delay:.7s}.d4{animation-delay:.95s}.d5{animation-delay:1.2s}.d6{animation-delay:1.45s}
    .float{animation:fl 5.5s ease-in-out infinite}@keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
    .shadow{animation:sh 5.5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes sh{0%,100%{opacity:.75;transform:scaleX(1)}50%{opacity:.5;transform:scaleX(.86)}}
    .hot{transform-box:fill-box;transform-origin:center;animation:hot 2.4s ease-out infinite}@keyframes hot{0%{transform:scale(.4);opacity:1}100%{transform:scale(2.6);opacity:0}}
    .road{stroke-dasharray:14 18;animation:road 1.4s linear infinite}@keyframes road{to{stroke-dashoffset:-32}}
    .sweep{animation:sw 5s linear infinite}@keyframes sw{from{transform:translateX(-300px)}to{transform:translateX(1280px)}}
    .h1{font-weight:700;font-size:58px;letter-spacing:-2px}"""
    bw = 468; bh = bw * BH / BW; bx, by = 724, 96
    spots = [(bx + fx * bw, by + fy * bh) for fx, fy in [(.235, .48), (.19, .83), (.84, .76), (.63, .36)]]
    chips = ''.join(f'''<g><animateMotion dur="24s" begin="{b}s" repeatCount="indefinite" path="M0 -226 C 170 -226 300 -120 300 0 C 300 120 170 226 0 226 C -170 226 -300 120 -300 0 C -300 -120 -170 -226 0 -226 Z"/>
      <rect x="-84" y="-30" width="168" height="60" rx="18" fill="#fff" fill-opacity=".09" stroke="#fff" stroke-opacity=".2"/><text x="-62" y="2" font-size="20" font-weight="700" fill="#fff">{t}</text><text class="mono" x="-62" y="20" font-size="9.5" letter-spacing="2" fill="#cfc9d0">{s}</text></g>''' for t, s, b in [('120 km', 'MAX RANGE', 0), ('24 months', 'WARRANTY', -8), ('Graphene', 'OR LITHIUM', -16)])
    nav = ''.join(f'<text class="body" x="{x}" y="56" font-size="15" fill="#d8d3d8" text-anchor="middle">{t}</text>' for x, t in [(528, 'Models'), (598, 'About'), (696, 'Service Center'), (798, 'Deals'), (868, 'Contact')])
    body = f'''<circle cx="80" cy="40" r="520" fill="url(#gA)" class="pa"/><circle cx="1260" cy="660" r="480" fill="url(#gB)" class="pa" style="animation-delay:-3s"/><circle cx="{bx+bw/2}" cy="{by+bh/2}" r="300" fill="url(#gA)" opacity=".55"/>
<image class="rise d1" href="{LOGO}" x="72" y="34" height="34" width="{34*LW/LH:.0f}"/>
<g class="rise d1"><rect x="372" y="26" width="540" height="50" rx="25" fill="#fff" fill-opacity=".07" stroke="#fff" stroke-opacity=".13"/><rect x="404" y="32" width="84" height="38" rx="19" fill="url(#gBtn)"/><text class="body" x="446" y="56" font-size="15" font-weight="600" fill="#fff" text-anchor="middle">Home</text>{nav}</g>
<g class="rise d1"><rect x="1046" y="26" width="162" height="50" rx="25" fill="url(#gBtn)"/><text class="body" x="1100" y="57" font-size="15" font-weight="600" fill="#fff" text-anchor="middle">Let’s Talk</text><g transform="translate(1160 51)">{ARROW}</g></g>
<g class="rise d2"><circle cx="78" cy="152" r="5" fill="#ED1C24"/><text class="mono" x="96" y="157" font-size="13" letter-spacing="5" fill="#e3dde3">SAB KI APNI RIDE!</text></g>
<g class="rise d3"><text class="h1" x="70" y="236" fill="#f4f2f2">Electric</text></g><g class="rise d4"><text class="h1" x="70" y="304" fill="#f4f2f2">scooters for</text></g><g class="rise d5"><text class="h1" x="70" y="372" fill="#ED1C24">every street.</text></g>
<g class="rise d6"><text class="body" x="72" y="436" font-size="18" fill="#a7a3a8">Stylish, affordable, eco-friendly two-wheelers made in Lahore —</text><text class="body" x="72" y="462" font-size="18" fill="#a7a3a8">graphene &amp; lithium batteries, up to 120 km range, 24-month warranty.</text>
<rect x="72" y="500" width="214" height="56" rx="28" fill="url(#gBtn)"/><rect x="72" y="500" width="214" height="56" rx="28" fill="#ED1C24" opacity=".35" filter="url(#b20)"/><text class="body" x="108" y="534" font-size="16" font-weight="600" fill="#fff">Explore 8 models</text><g transform="translate(250 528)">{ARROW}</g>
<rect x="302" y="500" width="170" height="56" rx="28" fill="#fff" fill-opacity=".06" stroke="#fff" stroke-opacity=".22"/><text class="body" x="387" y="534" font-size="16" font-weight="600" fill="#fff" text-anchor="middle">Find a dealer</text></g>
<ellipse class="shadow" cx="{bx+bw/2+8}" cy="{by+bh+14}" rx="210" ry="22" fill="#000" opacity=".8" filter="url(#b8)"/>
<g class="float"><image href="{BIKE}" x="{bx}" y="{by}" width="{bw}" height="{bh:.0f}"/>{''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="9" fill="#050506" fill-opacity=".55" stroke="#fff" stroke-width="2.5"/><circle class="hot" cx="{x:.0f}" cy="{y:.0f}" r="9" fill="none" stroke="#ED1C24" stroke-width="2" style="animation-delay:{i*.6}s"/>' for i, (x, y) in enumerate(spots))}</g>
<g transform="translate({bx+bw/2:.0f} {by+bh/2+20:.0f})">{chips}</g>
<line class="road" x1="0" y1="632" x2="1280" y2="632" stroke="#ED1C24" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/><rect x="0" y="650" width="1280" height="4" fill="url(#gBrand)"/><g clip-path="url(#cb)"><rect class="sweep" y="650" width="260" height="4" fill="#fff" opacity=".85"/></g>'''
    svg('hero', 1280, 660, css, '<clipPath id="cb"><rect y="650" width="1280" height="4"/></clipPath>', body)

def ride():
    path = "M 1060 -70 C 830 0, 470 30, 240 230 C 330 340, 740 270, 920 360 C 870 450, 580 500, 380 520"
    steps = [('01 · QUALITY', 'Durable construction.', 'Tough frame, powerful motors.'), ('02 · WARRANTY', 'Stress-free claims.', 'Up to 24 months on the motor.'), ('03 · SERVICE', 'Door-to-door service.', 'Dealers, service centers, helpline.'), ('04 · RANGE', 'Up to 120 km a charge.', 'Graphene or lithium batteries.')]
    css = """.draw{stroke-dasharray:1;stroke-dashoffset:1;animation:dr 12s linear infinite}@keyframes dr{0%{stroke-dashoffset:1}92%,100%{stroke-dashoffset:0}}
    .cap{opacity:0;animation:cap 12s infinite}@keyframes cap{0%{opacity:0;transform:translateY(16px)}4%,22%{opacity:1;transform:none}27%,100%{opacity:0}}
    .dot{fill:#fff;fill-opacity:.2;animation:dot 12s infinite}@keyframes dot{0%,24%{fill:#ED1C24;fill-opacity:1}27%,100%{fill:#fff;fill-opacity:.2}}"""
    bw = 270; bh = bw * BH / BW
    caps = ''.join(f'<g class="cap" style="animation-delay:{i*3}s"><rect x="820" y="372" width="400" height="150" rx="26" fill="#08080a" fill-opacity=".82" stroke="#fff" stroke-opacity=".12"/><text class="mono" x="850" y="412" font-size="12" letter-spacing="3" fill="#ED1C24">{a}</text><text x="850" y="456" font-size="28" font-weight="700" fill="#fff">{b}</text><text class="body" x="850" y="490" font-size="15" fill="#a7a3a8">{c}</text></g>' for i, (a, b, c) in enumerate(steps))
    dots = ''.join(f'<rect class="dot" x="{72+i*58}" y="520" width="42" height="5" rx="3" style="animation-delay:{i*3}s"/>' for i in range(4))
    body = f'''<circle cx="200" cy="120" r="420" fill="url(#gA)" class="pa"/><text class="mono" x="72" y="80" font-size="12" letter-spacing="5" fill="#e3dde3">● WHY EVEE?</text>
<text x="70" y="150" font-size="60" font-weight="700" letter-spacing="-2" fill="#f4f2f2">Coming <tspan fill="#ED1C24">your way.</tspan></text>
<path d="{path}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2" stroke-dasharray="3 12"/><path class="draw" d="{path}" pathLength="1" fill="none" stroke="#ED1C24" stroke-width="4" stroke-linecap="round"/>
<g><animateMotion dur="12s" repeatCount="indefinite" path="{path}" keyPoints="0;.92" keyTimes="0;1" calcMode="linear"/><g><animateTransform attributeName="transform" type="scale" dur="12s" repeatCount="indefinite" calcMode="linear" keyTimes="0;.28;.4;.6;.72;.92;1" values="0.32 0.32;0.62 0.62;-0.7 0.7;-0.86 0.86;0.98 0.98;1.15 1.15;1.15 1.15"/><image href="{BIKE}" x="{-bw/2:.0f}" y="{-bh*.62:.0f}" width="{bw}" height="{bh:.0f}"/></g></g>
{caps}{dots}<rect y="556" width="1280" height="4" fill="url(#gBrand)"/>'''
    svg('ride', 1280, 560, css, '', body)

def models():
    cw, gap = 230, 22; defs = ''
    for i, (mid, name, price) in enumerate(MODELS):
        uri, _ = img_uri(P(f'public/images/models/{mid}-thumb.webp'), 260, 72, rgba=False)
        defs += f'<g id="m{i}"><rect width="{cw}" height="300" rx="24" fill="#f3f3f4"/><clipPath id="cp{i}"><rect width="{cw}" height="216" rx="24"/></clipPath><image href="{uri}" x="-6" y="-8" width="{cw+12}" height="{(cw+12)*1.25:.0f}" clip-path="url(#cp{i})" preserveAspectRatio="xMidYMin slice"/><text x="20" y="250" font-size="20" font-weight="700" fill="#0b0b0d">{name}</text><text class="mono" x="20" y="276" font-size="11" letter-spacing="1" fill="#6b6870">FROM <tspan fill="#B81D24" font-size="13">Rs {price:,}</tspan></text></g>'
    step = cw + gap; total = step * len(MODELS)
    row = ''.join(f'<use href="#m{i}" x="{k*total+i*step}" y="0"/>' for k in (0, 1) for i in range(len(MODELS)))
    defs += '<linearGradient id="fL" x1="0" x2="1"><stop offset="0" stop-color="#050506"/><stop offset="1" stop-color="#050506" stop-opacity="0"/></linearGradient><linearGradient id="fR" x1="1" x2="0"><stop offset="0" stop-color="#050506"/><stop offset="1" stop-color="#050506" stop-opacity="0"/></linearGradient>'
    body = f'''<circle cx="1100" cy="400" r="420" fill="url(#gB)" class="pa"/><text class="mono" x="72" y="64" font-size="12" letter-spacing="5" fill="#e3dde3">● THE LINE-UP</text>
<text x="70" y="124" font-size="52" font-weight="700" letter-spacing="-2" fill="#f4f2f2">Choose from <tspan fill="#ED1C24">8 models.</tspan></text>
<g transform="translate(40 150)"><g><animateTransform attributeName="transform" type="translate" from="0 0" to="{-total} 0" dur="46s" repeatCount="indefinite"/>{row}</g></g>
<rect width="90" height="470" fill="url(#fL)"/><rect x="1190" width="90" height="470" fill="url(#fR)"/><rect y="466" width="1280" height="4" fill="url(#gBrand)"/>'''
    svg('models', 1280, 470, '', defs, body)

def security():
    L = [('CONTENT-SECURITY-POLICY', 'Strict CSP', 'no inline script · no inline style'), ('XSS DEFENCE', 'Escaped output', 'allow-listed URL params'), ('ANTI-BOT', 'Honeypot + timing', 'rate-limited submits')]
    R = [('SUPPLY CHAIN', 'npm audit: 0', 'lock-file · Dependabot · CodeQL'), ('PRIVACY', 'No cookies', 'click-to-load YouTube'), ('CLICKJACKING', 'Frame-buster', 'noopener on every link')]
    css = """.flow{stroke-dasharray:6 10;animation:fw 1.6s linear infinite}@keyframes fw{to{stroke-dashoffset:-32}}
    .shield{stroke-dasharray:1;stroke-dashoffset:1;animation:sh 5s ease-in-out infinite}@keyframes sh{0%{stroke-dashoffset:1}55%,100%{stroke-dashoffset:0}}
    .tick{stroke-dasharray:1;stroke-dashoffset:1;animation:tk 5s ease-in-out infinite}@keyframes tk{0%,45%{stroke-dashoffset:1}70%,100%{stroke-dashoffset:0}}
    .scan{animation:sc 3.4s ease-in-out infinite}@keyframes sc{0%{transform:translateY(-110px);opacity:0}15%,85%{opacity:1}100%{transform:translateY(120px);opacity:0}}
    .badge{opacity:0;animation:bd .9s ease-out forwards}@keyframes bd{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}"""
    def badge(x, y, t, a, b, i): return f'<g class="badge" style="animation-delay:{.2+i*.25}s"><rect x="{x}" y="{y}" width="340" height="104" rx="22" fill="#fff" fill-opacity=".05" stroke="#fff" stroke-opacity=".14"/><circle cx="{x+314}" cy="{y+52}" r="6" fill="#ED1C24"><animate attributeName="opacity" values="1;.25;1" dur="2s" begin="{i*.4}s" repeatCount="indefinite"/></circle><text class="mono" x="{x+24}" y="{y+34}" font-size="10.5" letter-spacing="3" fill="#ED1C24">{t}</text><text x="{x+24}" y="{y+66}" font-size="24" font-weight="700" fill="#fff">{a}</text><text class="body" x="{x+24}" y="{y+90}" font-size="13.5" fill="#a7a3a8">{b}</text></g>'
    bl = ''.join(badge(60, 90 + i * 128, *L[i], i) for i in range(3)); br = ''.join(badge(880, 90 + i * 128, *R[i], i + 3) for i in range(3))
    lines = ''.join(f'<path class="flow" d="M400 {142+i*128} C 500 {142+i*128}, 520 260, 590 260" fill="none" stroke="#ED1C24" stroke-opacity=".6" stroke-width="2"/><path class="flow" d="M880 {142+i*128} C 780 {142+i*128}, 760 260, 690 260" fill="none" stroke="#ED1C24" stroke-opacity=".6" stroke-width="2"/>' for i in range(3))
    sp = "M0 -118 L96 -80 V10 C96 70 54 110 0 132 C-54 110 -96 70 -96 10 V-80 Z"
    body = f'''<circle cx="640" cy="260" r="330" fill="url(#gA)" class="pa"/><text class="mono" x="72" y="56" font-size="12" letter-spacing="5" fill="#e3dde3">● SECURITY BY DESIGN</text>{lines}
<g transform="translate(640 260)"><path class="shield" pathLength="1" d="{sp}" fill="#ED1C24" fill-opacity=".12" stroke="url(#gBtn)" stroke-width="6" stroke-linejoin="round"/><path class="tick" pathLength="1" d="M-40 6 L-10 38 L46 -26" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><g clip-path="url(#sc)"><rect class="scan" x="-100" y="-4" width="200" height="8" fill="#fff" opacity=".8" filter="url(#b8)"/></g></g>{bl}{br}
<text class="mono" x="640" y="470" font-size="12" letter-spacing="4" fill="#8b868d" text-anchor="middle">STATIC · FRONTEND-ONLY · NO BACKEND · NO DATABASE · NO ACCOUNTS</text><rect y="516" width="1280" height="4" fill="url(#gBrand)"/>'''
    svg('security', 1280, 520, css, f'<clipPath id="sc" transform="translate(640 260)"><path d="{sp}"/></clipPath>', body)

def stack():
    items = ['Vite 7', 'GSAP + MotionPath', 'ScrollTrigger', 'Lenis', 'Vanilla JS (ES modules)', 'CSS variables', 'GitHub Pages', 'Python · Pillow · OpenCV']
    css = ".chip{animation:fl 4.5s ease-in-out infinite}@keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}"
    x, y, out = 60, 88, ''
    for i, t in enumerate(items):
        w = 44 + len(t) * 11.2
        if x + w > 1220: x = 60; y += 76
        out += f'<g class="chip" style="animation-delay:{i*.35}s"><rect x="{x}" y="{y}" width="{w:.0f}" height="52" rx="26" fill="#fff" fill-opacity=".06" stroke="#ED1C24" stroke-opacity=".5"/><circle cx="{x+26}" cy="{y+26}" r="5" fill="#ED1C24"/><text x="{x+42}" y="{y+33}" font-size="17" font-weight="600" fill="#f4f2f2">{t}</text></g>'; x += w + 16
    svg('stack', 1280, 230, css, '', f'<text class="mono" x="72" y="52" font-size="12" letter-spacing="5" fill="#e3dde3">● BUILT WITH</text>{out}<rect y="226" width="1280" height="4" fill="url(#gBrand)"/>')

def palette():
    cols = [('Brand Red', '#ED1C24', '#fff'), ('Deep Red', '#B81D24', '#fff'), ('Flame Orange', '#F06338', '#fff'), ('Black', '#000000', '#fff'), ('Dark Gray', '#333333', '#fff'), ('Gray', '#646464', '#fff'), ('White', '#FFFFFF', '#000')]
    css = ".sw{opacity:0;animation:up .9s cubic-bezier(.2,.7,.2,1) forwards}@keyframes up{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}.bar{animation:bar 4s ease-in-out infinite alternate}@keyframes bar{from{transform:translateX(-30px)}to{transform:translateX(30px)}}"
    sw = ''.join(f'<g class="sw" style="animation-delay:{i*.12}s"><rect x="{60+i*170}" y="86" width="156" height="150" rx="22" fill="{c}" stroke="#fff" stroke-opacity=".18"/><text x="{80+i*170}" y="118" font-size="16" font-weight="700" fill="{t}">{n}</text><text class="mono" x="{80+i*170}" y="214" font-size="13" fill="{t}">{c}</text></g>' for i, (n, c, t) in enumerate(cols))
    svg('palette', 1280, 300, css, '', f'<text class="mono" x="72" y="52" font-size="12" letter-spacing="5" fill="#e3dde3">● BRAND PALETTE</text>{sw}<rect x="60" y="256" width="1160" height="22" rx="11" fill="url(#gBrand)"/><rect class="bar" x="520" y="256" width="120" height="22" rx="11" fill="#fff" opacity=".18"/>')

def stats():
    items = [('06', 'PAGES'), ('08', 'MODELS'), ('30', 'DEALERS'), ('00', 'VULNERABILITIES')]
    css = ".st{opacity:0;animation:pop .8s cubic-bezier(.2,.7,.2,1) forwards;transform-box:fill-box;transform-origin:center}@keyframes pop{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}"
    out = ''.join(f'<g class="st" style="animation-delay:{i*.15}s"><rect x="{60+i*292}" y="30" width="270" height="150" rx="26" fill="{"url(#gBtn)" if i==0 else "#ffffff0d"}" stroke="#fff" stroke-opacity=".14"/><text x="{88+i*292}" y="114" font-size="76" font-weight="700" letter-spacing="-3" fill="#fff">{n}</text><text class="mono" x="{90+i*292}" y="152" font-size="12" letter-spacing="4" fill="{"#fff" if i==0 else "#a7a3a8"}">{l}</text></g>' for i, (n, l) in enumerate(items))
    svg('stats', 1280, 210, css, '', out)

def divider():
    css = ".run{animation:run 3.2s linear infinite}@keyframes run{from{transform:translateX(-300px)}to{transform:translateX(1280px)}}"
    svg('divider', 1280, 24, css, '<clipPath id="c"><rect y="8" width="1280" height="8"/></clipPath><linearGradient id="hl"><stop offset="0" stop-color="#ED1C24" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#F06338" stop-opacity="0"/></linearGradient>',
        '<rect y="10" width="1280" height="3" fill="url(#gBrand)" opacity=".55"/><g clip-path="url(#c)"><rect class="run" y="9" width="300" height="5" fill="url(#hl)"/></g>', bg=False)

def footer():
    css = ".ul{stroke-dasharray:1;stroke-dashoffset:1;animation:ul 3.5s ease-in-out infinite alternate}@keyframes ul{to{stroke-dashoffset:0}}"
    body = f'''<circle cx="640" cy="320" r="460" fill="url(#gA)" class="pa"/><image class="rise" href="{LOGO}" x="580" y="30" width="120" height="{120*LH/LW:.0f}"/>
<text class="mono rise" x="640" y="132" font-size="12" letter-spacing="6" fill="#F06338" text-anchor="middle" style="animation-delay:.2s">THIS PROJECT WAS DESIGNED BY</text>
<text class="rise" x="640" y="196" font-size="54" font-weight="800" letter-spacing="2" text-anchor="middle" fill="#f4f2f2" style="animation-delay:.4s">ALIYAN <tspan fill="#ED1C24">SALEEM</tspan></text>
<path class="ul" pathLength="1" d="M440 220 H840" stroke="url(#gBtn)" stroke-width="4" stroke-linecap="round"/>
<text class="mono rise" x="640" y="262" font-size="11.5" letter-spacing="4" fill="#8b868d" text-anchor="middle" style="animation-delay:.7s">CREATIVE STUDIO · EVEE ELECTRIC SCOOTER SHOWCASE · ALL RIGHTS RESERVED</text><rect y="296" width="1280" height="4" fill="url(#gBrand)"/>'''
    svg('footer', 1280, 300, css, '', body)

if __name__ == '__main__':
    for n in (sys.argv[1:] or ['hero', 'ride', 'models', 'security', 'stack', 'palette', 'stats', 'divider', 'footer']): globals()[n]()
