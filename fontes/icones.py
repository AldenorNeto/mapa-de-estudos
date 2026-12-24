# Gera os ícones do app: um pequeno grafo, dentro da área segura do maskable.
import os
from PIL import Image, ImageDraw
pasta = os.path.join(os.path.dirname(__file__), '..', 'icons')
B = 1024
im = Image.new('RGB', (B, B), '#0d1319')
d = ImageDraw.Draw(im)
centro = (512, 512)
nos = [(512, 240, '#f2c230'), (770, 420, '#4db6ac'), (690, 740, '#c77d92'), (300, 710, '#8c9bd1'), (250, 390, '#d8894a')]
for x, y, cor in nos:
    d.line([centro, (x, y)], fill=cor, width=30)
for x, y, cor in nos:
    d.ellipse([x - 70, y - 70, x + 70, y + 70], fill=cor)
d.ellipse([402, 402, 622, 622], fill='#c58bff')
for nome, lado in [('icon-192.png', 192), ('icon-512.png', 512), ('apple-touch-icon.png', 180)]:
    im.resize((lado, lado), Image.LANCZOS).save(os.path.join(pasta, nome))
