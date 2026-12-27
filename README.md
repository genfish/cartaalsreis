# Carta als Reis d'Orient

Aplicació web per escriure i compartir la carta als Reis d'Orient. Perfecte per a nens i adults que volen fer arribar els seus desitjos de manera especial.

## Característiques

- Escriure la carta amb una tipografia elegant (Pacifico) en 10 línies fixes: la pàgina no s'allarga mai
- El text i la signatura es desen al navegador (`localStorage`) i es recuperen en tornar a obrir la pàgina
- Botó "Començar de nou" per esborrar la carta i la signatura
- Decoracions festives amb emojis nadalencs al voltant de la carta
- Espai per signar o dibuixar amb dit/ratolí
- Impressió en una pàgina A4 (amb o sense decoracions)
- Compartir a xarxes socials (WhatsApp, X, Facebook, Instagram, Bluesky, Threads, Mastodon); Instagram només apareix al mòbil
- Web Share API nativa en dispositius mòbils

## Demo

Obre `index.html` directament al navegador o desplega-ho en qualsevol servidor web estàtic.

## Ús

1. **Escriure**: Fes clic a una ratlla i comença a escriure. Quan les 10 línies són plenes, no s'hi pot afegir més text. Si la tipografia no es pot carregar i el text desat no hi cap, la lletra es redueix perquè es vegi sencer
2. **Signar**: Dibuixa la teva signatura o nom a l'espai de signatura (a l'esquerra de "Gràcies")
3. **Imprimir**: Clica "Imprimir" i tria si vols incloure les decoracions o no
4. **Compartir**: Clica "Compartir" per generar una imatge i enviar-la a les xarxes socials
5. **Començar de nou**: Clica "Començar de nou" i confirma-ho. S'esborren el text i la signatura, també els desats al navegador, i no es pot desfer

## Estructura del projecte

```
CartaAlsReis/
├── index.html            # Pàgina principal i metadades per a les vistes prèvies
├── styles.css            # Estils CSS
├── script.js             # Lògica JavaScript (inclou els emojis de la decoració)
├── favicon.ico           # Icona de la pestanya
├── icones/               # Icona de la pestanya (SVG) i logotips de les xarxes
├── previsualitzacio.png  # Imatge que es mostra en compartir l'enllaç (1200x630)
├── robots.txt            # Indicacions per als rastrejadors
└── README.md             # Aquest fitxer
```

## Dependències externes (CDN)

- [html2canvas](https://html2canvas.hertzen.com/) - Generació d'imatges
- [signature_pad](https://github.com/szimek/signature_pad) - Canvas de signatura
- [Google Fonts (Pacifico)](https://fonts.google.com/specimen/Pacifico) - Tipografia

Els emojis són els del sistema: `script.js` els dibuixa en SVG generats al moment.

## Funcionalitats tècniques

### Signatura digital
- Dibuix amb ratolí o pantalla tàctil
- Corbes Bézier suaus
- Botó per esborrar
- Compatible amb impressió i captura d'imatge

### Compartició a xarxes socials
- **Mòbil**: Utilitza Web Share API nativa per compartir directament
- **Escriptori**: Modal amb opcions per copiar/descarregar la imatge i enllaços a les xarxes (es tanca amb Escape)
- El text compartit inclou l'enllaç de la pàgina si s'obre des d'un servidor web; obrint el fitxer del disc no s'hi posa (Facebook rep `https://cartaalsreis.cat/`)
- Instagram no permet preparar el text: s'obre la web i cal enganxar-hi la imatge

### Impressió
- Format A4 optimitzat
- Opció d'imprimir amb o sense decoracions festives
- Compatible amb impressores domèstiques

## Navegadors compatibles

- Chrome/Edge (recomanat)
- Firefox
- Safari

## Llicència

MIT License - Lliure per utilitzar, modificar i distribuir.

Els logotips de les xarxes (`icones/`) provenen de [Simple Icons](https://simpleicons.org/) 16.42.0 (CC0 1.0), amb el color de cada marca. Les marques són dels seus propietaris. La icona de la pestanya és pròpia.

## Autor

DevId - Genfish Informàtica SL

---

Bones festes i que els Reis us portin molts regals!
