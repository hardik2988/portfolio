"""Self-hosts the site's fonts in public/fonts. Hindi is only used for the name, so it is cut down to those letters."""
import os, re, urllib.parse, urllib.request

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public', 'fonts')
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36'}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=20).read()

FACES = {
    'inter': ('Inter:wght@400..600', None),
    'inter-tight': ('Inter+Tight:wght@500..700', None),
    'manrope': ('Manrope:wght@500..800', None),
    'jetbrains-mono': ('JetBrains+Mono:wght@500', None),
    'name-hindi': ('Noto+Sans+Devanagari:wght@700', 'हार्दिक कुमार'),
}
os.makedirs(OUT, exist_ok=True)
for name, (family, text) in FACES.items():
    url = f'https://fonts.googleapis.com/css2?family={family}&display=swap' + (f'&text={urllib.parse.quote(text)}' if text else '')
    css = get(url).decode()
    block = css if text else css.split('/* latin */')[1]
    data = get(re.search(r'url\((https://[^)]+)\)', block).group(1))
    with open(os.path.join(OUT, name + '.woff2'), 'wb') as f:
        f.write(data)
    print(name, len(data) // 1024, 'KB', data[:4])
