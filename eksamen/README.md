# IT-hendelsessystem — Helsestasjon

Enkel webbasert løsning for registrering og oppfølging av IT-hendelser
ved helsestasjonen. Utviklet som skoleprosjekt.

---

## Funksjoner

- Registrer ny IT-hendelse med tittel, kategori, prioritet og beskrivelse
- Kategorier: PC, Skriver, Nettverk, Programvare
- Prioritet: Lav, Middels, Høy
- Status: Ny → Under behandling → Løst
- Sanntidsoversikt over alle saker (Firebase)
- Filtrering etter status og prioritet
- Enkel validering av skjema

---

## Teknologi

- **Backend:** Python + Flask
- **Database:** Firebase Firestore (sanntid)
- **Frontend:** HTML, CSS, JavaScript (ingen npm/bygg nødvendig)

---

## Kom i gang

### 1. Klon prosjektet
```bash
git clone https://github.com/DITT-BRUKERNAVN/it-hendelser-helsestasjon.git
cd it-hendelser-helsestasjon
```

### 2. Installer avhengigheter
```bash
pip install flask firebase-admin
```

### 3. Sett opp Firebase
1. Gå til [console.firebase.google.com](https://console.firebase.google.com)
2. Opprett prosjekt → aktiver Firestore Database (test mode)
3. ⚙️ → Tjenestekontoer → Generer privat nøkkel → lagre som `serviceAccountKey.json`
4. ⚙️ → Dine apper → Kopier `firebaseConfig` inn i `templates/index.html`

### 4. Start serveren
```bash
python app.py
```

Åpne nettleseren på: **http://127.0.0.1:5000**

---

## Dokumentasjon

Se mappen `docs/` for:
- Arbeidsplan
- Brukere, grupper og mapper
- Feilsøkningslogg
- Brukerveiledning
- Sikkerhet og personvern

---

> ⚠️ Ikke skriv inn navn, personnummer eller annen personlig informasjon i systemet.
