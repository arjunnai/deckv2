# Folds dist/ into one self-contained deck.html that opens straight from disk.
import re, pathlib
d = pathlib.Path('dist'); h = (d / 'index.html').read_text()
h = re.sub(r'<link rel="stylesheet"[^>]*href="\./([^"]+)"[^>]*>', lambda m: '<style>' + (d / m[1]).read_text() + '</style>', h)
h = re.sub(r'<script type="module"[^>]*src="\./([^"]+)"[^>]*></script>', lambda m: '<script type="module">' + (d / m[1]).read_text().replace('</script', '<\\/script') + '</script>', h)
assert 'src="./' not in h and 'href="./' not in h, 'unlinked asset left'
pathlib.Path('deck.html').write_text(h)
