"""Reproduce the three combined Arabic/Latin Fontsource subsets (fonttools + brotli)."""
from pathlib import Path
from fontTools.merge import Merger
from fontTools import subset
root=Path('node_modules/@fontsource/ibm-plex-sans-arabic/files')
out=Path('public/fonts');out.mkdir(exist_ok=True)
for weight in [400,600,700]:
    font=Merger().merge([str(root/f'ibm-plex-sans-arabic-{subset}-{weight}-normal.woff2') for subset in ['arabic','latin']])
    # Preserve every shipped string, Latin-1, and the Arabic alphabet/marks so
    # search entry is not limited to names currently present in the catalogue.
    text=''.join(p.read_text(encoding='utf-8') for directory in ['src','content','design/fixtures'] for p in Path(directory).rglob('*') if p.suffix in ['.ts','.tsx','.astro','.json'])
    unicodes=set(map(ord,text))|set(range(0x20,0x100))|set(range(0x621,0x653))|set(range(0x660,0x66a))
    options=subset.Options();options.layout_features=['*'];options.name_IDs=['*'];options.name_legacy=True;options.name_languages=['*']
    subsetter=subset.Subsetter(options=options);subsetter.populate(unicodes=unicodes);subsetter.subset(font)
    font.flavor='woff2'
    font.save(out/f'ibm-plex-sans-arabic-{weight}.woff2')
