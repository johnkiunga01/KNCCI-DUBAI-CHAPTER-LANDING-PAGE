"""Run from project root with Python fonttools and brotli installed."""
from pathlib import Path
import re
from fontTools.ttLib import TTFont
from fontTools import subset
for weight in ['Regular','Bold']:
 font=TTFont(f'public/fonts/Lato-{weight}.ttf');font.flavor='woff2';font.save(f'public/fonts/Lato-{weight}.woff2')
source=Path('node_modules/@phosphor-icons/web/src/regular/style.css').read_text()
names=['arrow-right','arrow-left','arrow-up-right','download-simple','list','x','seal-check','check-circle']
codes={name:int(re.search(r'\.ph-'+re.escape(name)+r':before\s*\{\s*content:\s*"\\([a-f0-9]+)"',source).group(1),16) for name in names}
font=TTFont('node_modules/@phosphor-icons/web/src/regular/Phosphor.ttf');options=subset.Options();options.flavor='woff2';subsetter=subset.Subsetter(options);subsetter.populate(unicodes=list(codes.values()));subsetter.subset(font);font.flavor='woff2';font.save('public/fonts/Phosphor-Subset.woff2')
css='@font-face{font-family:Phosphor;src:url("/fonts/Phosphor-Subset.woff2") format("woff2");font-display:block}\n.ph{font-family:Phosphor!important;font-style:normal;font-weight:normal;font-variant:normal;text-transform:none;line-height:1;letter-spacing:0;display:inline-block;-webkit-font-smoothing:antialiased}\n'
css+='\n'.join(f'.ph-{name}:before{{content:"\\{code:x}"}}' for name,code in codes.items())+'\n'
Path('src/styles/icons.css').write_text(css)
Path('public/fonts/Phosphor-LICENSE.txt').write_text(Path('node_modules/@phosphor-icons/web/LICENSE').read_text())
