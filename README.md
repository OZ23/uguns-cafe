# Uguns Cafe — mājaslapa ar admin paneli

Next.js mājaslapa ar iebūvētu admin paneli adresē **/admin**. Tur Uguns komanda pati maina:

- **Ēdienkarte**: kategorijas (pievienot, pārdēvēt, kārtot, paslēpt) un ēdieni (nosaukums, apraksts, cena, bilde, uzlīme „Populārs”, rādīt/paslēpt, izcelt sākumlapā, dublēt, kārtot)
- **Sākumlapa**: galvenais bloks (virsraksti, teksts, bilde, pogas, skaitļi, balvas uzlīme), skrejošā josla, izbraukumu sadaļa, ēdienkartes lapas teksti
- **Jaunumi**: neierobežots skaits kartīšu ar bildi, datumu, uzlīmi un saiti
- **Lokācijas**: adrese, darba laiks, telefons (uzspiežot zvana), pogas (Bolt, Wolt, karte, rezervācija…)
- **Izvēlne, pogas, kājene**: visi izvēlnes punkti, pogas galvenē, kājenes saites, kontakti un sociālie tīkli
- **Logo, krāsas, SEO**: logo bilde vai teksta logo, visas lapas krāsas, Google virsraksts un apraksts
- **Versijas**: katra saglabāšana ir versija (glabājas pēdējās 50), vienā klikšķī var atgriezties

Jebkura poga/saite pieņem: `https://…` (ārēja saite, atveras jaunā cilnē), `/edienkarte` (lapas sadaļa), `tel:+37120000000` (zvans), `mailto:info@…` (e-pasts).

Ēdiens **bez cenas** lapā netiek rādīts (adminā tas ir iezīmēts dzeltenā krāsā).

## Kur viss glabājas

| Kas | Kur |
|---|---|
| Kods | GitHub repozitorijs (klienta kontā) |
| Lapa (hostings) | Vercel projekts (klienta Vercel komandā) |
| Teksti, ēdienkarte, cenas | Vercel Blob → `content/<laiks>.json` (katra saglabāšana = jauna versija) |
| Augšupielādētās bildes | Vercel Blob → `uploads/` |
| Sākuma bildes no Wolt | `public/menu/` repozitorijā |
| Domēns ugunscafe.lv | Paliek pie esošā reģistratora, mainās tikai DNS ieraksti |

Bez Vercel (lokāli vai uz sava servera) saturs glabājas mapē `data/` — tad šī mape jādublē.

## Palaišana lokāli

```bash
npm install
cp .env.example .env.local   # ieraksti ADMIN_PASSWORD
npm run dev                  # http://localhost:3000 un http://localhost:3000/admin
```

## Publicēšana Vercel (klienta kontā)

1. Klients izveido **Vercel kontu** un **Pro** komandu, pievieno savu karti (Settings → Billing). Hobby plāns ir tikai nekomerciālām lapām.
2. Kods tiek ielikts klienta **GitHub** kontā (vai repozitorijs tiek nodots: GitHub → Settings → Transfer ownership).
3. Vercel → **Add New → Project** → izvēlas repozitoriju → Deploy.
4. Projektā **Storage → Create → Blob** → pieslēdz projektam (Vercel pats pievieno `BLOB_READ_WRITE_TOKEN`).
5. **Settings → Environment Variables** → `ADMIN_PASSWORD` = gara parole → Redeploy.
6. **Settings → Domains** → pievieno `ugunscafe.lv` un `www.ugunscafe.lv`, pie domēna reģistratora ieliek Vercel norādītos DNS ierakstus.
7. Atver `/admin`, ielogojas, nospiež **Saglabāt un publicēt** vienreiz — tas izveido pirmo versiju krātuvē.

Ja lapu sākumā publicē aģentūras kontā: Vercel → Project → Settings → **Transfer Project** uz klienta komandu (Blob krātuve un vides mainīgie jāpārbauda pēc pārnešanas).

## Paroles maiņa

Vercel → Settings → Environment Variables → nomaina `ADMIN_PASSWORD` → Redeploy. Visi ielogotie tiek izlogoti, ja nomaina arī `ADMIN_SECRET`.
