# HTX & Ironman Planner
Ren HTML/CSS/JavaScript, ingen pakker, ingen udgifter.
Struktur: index.html (design), app.js (skærme), lib.js (import og planlægger), sw.js + manifest.json + icon.png (PWA), test.js.

## Kør lokalt
`python3 -m http.server 8000`, åbn http://localhost:8000. Test: `node test.js`.
## Gratis hosting
Læg mappens filer i et GitHub-repository og slå Pages til (eller brug Cloudflare Pages). Koden bliver offentlig på gratis GitHub Pages; dine data gør ikke. Publicér kun, hvis du vil.
## iPhone
Åbn HTTPS-adressen i Safari, Del, "Føj til hjemmeskærm". Åbn én gang online før offline brug.
## Lectio
Jeg har ikke kunnet bekræfte en officiel eksport. Se efter en eksport i Lectio; ellers lav en CSV (titel;dato;start;slut;type, type: lektion/lektie/aflevering) eller tast ind. Gentagne ICS-begivenheder (RRULE) udfoldes ikke. Upload ikke andre elevers oplysninger.
## Garmin
I Garmin Connect på computer: eksportér en aktivitet som GPX/TCX, eller aktivitetslisten som CSV. Vælg filen under Træning. Importér enten CSV eller GPX/TCX for samme tur for at undgå dubletter.
## AI
Planlæggeren er regelbaseret, ikke AI. Ingen API-nøgle. "Kopiér ugeoversigt" kan sættes ind i en AI-chat.
## Status
Virker: de 7 sider, dag/uge/måned, ICS/CSV/GPX/TCX-import, planforslag med godkendelse, statistik, eksport/sletning, offline.
Mangler: FIT, React/TypeScript/Tailwind, IndexedDB, indbygget AI, live Lectio/Garmin, gendannelse fra eksport.
