"""Recolle src/ et images/ en un seul fichier jouable : index.html. Aucune dépendance."""
import base64, pathlib, re
ici = pathlib.Path(__file__).parent
lire = lambda p: p.read_bytes().decode('utf-8')
mime = {'.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2'}

def image(m):
    p = ici / 'images' / m[1]
    return f'data:{mime[p.suffix]};base64,' + base64.b64encode(p.read_bytes()).decode()

js = ''.join(lire(p) for p in sorted((ici / 'src/js').glob('*.js')))
page = lire(ici / 'src/page.html').replace('@@STYLE@@', lire(ici / 'src/style.css')).replace('@@JEU@@', js)
page = re.sub(r'@@IMG:([\w.]+)@@', image, page)
(ici / 'index.html').write_bytes(page.encode('utf-8'))
print(f'index.html : {len(page) / 1e6:.1f} Mo')
