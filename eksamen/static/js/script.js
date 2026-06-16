
const tittelInput = document.getElementById("tittel");
const kategoriInput = document.getElementById("kategori");
const prioritetInput = document.getElementById("prioritet");
const beskrivelseInput = document.getElementById("beskrivelse");
const sendBtn = document.getElementById("send-btn");
const tabellBody = document.getElementById("tabell-body");
const firebaseStatus = document.getElementById("firebase-status");


const filterStatus = document.getElementById("filter-status");
const filterPrioritet = document.getElementById("filter-prioritet");


const statTotal = document.getElementById("stat-total");
const statHoy = document.getElementById("stat-hoy");
const statUnder = document.getElementById("stat-under");
const statLost = document.getElementById("stat-lost");


const db = firebase.firestore();
const hendelser = db.collection("it_hendelser");

let alleHendelser = [];

function lastData() {
  hendelser.orderBy("opprettet", "desc").onSnapshot(
    (snapshot) => {
      // Oppdater status
      firebaseStatus.textContent = "✓ Tilkoblet Firebase";
      firebaseStatus.style.color = "green";

      
      alleHendelser = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
     
        datoStr: doc.data().opprettet
          ? doc.data().opprettet.toDate().toLocaleString("no-NO")
          : "—"
      }));

  
      tegnTabell();
    },
    (error) => {
      firebaseStatus.textContent = "✗ Firebase feil";
      firebaseStatus.style.color = "red";
      console.error("Feil:", error);
    }
  );
}

sendBtn.addEventListener("click", async () => {

  if (!tittelInput.value.trim()) {
    document.getElementById("err-tittel").textContent = "Må fylle inn tittel";
    return;
  }

  if (!kategoriInput.value) {
    document.getElementById("err-kategori").textContent = "Må velge kategori";
    return;
  }

  if (!prioritetInput.value) {
    document.getElementById("err-prioritet").textContent = "Må velge prioritet";
    return;
  }


  const nyHendelse = {
    tittel: tittelInput.value.trim(),
    kategori: kategoriInput.value,
    prioritet: prioritetInput.value,
    beskrivelse: beskrivelseInput.value.trim(),
    status: "Ny",
    opprettet: firebase.firestore.FieldValue.serverTimestamp()
  };


  sendBtn.disabled = true;
  sendBtn.textContent = "Lagrer...";

  try {

    await hendelser.add(nyHendelse);


    tittelInput.value = "";
    kategoriInput.value = "";
    prioritetInput.value = "";
    beskrivelseInput.value = "";

    document.getElementById("err-tittel").textContent = "";
    document.getElementById("err-kategori").textContent = "";
    document.getElementById("err-prioritet").textContent = "";


    const msg = document.getElementById("suksess-melding");
    msg.style.display = "block";
    setTimeout(() => {
      msg.style.display = "none";
    }, 3000);

  } catch (error) {
    alert("Feil ved lagring: " + error.message);
  }


  sendBtn.disabled = false;
  sendBtn.textContent = "Lagre hendelse";
});

function tegnTabell() {
  
  const statusFilter = filterStatus.value;
  const prioritetFilter = filterPrioritet.value;


  let filtrert = alleHendelser;
  if (statusFilter) {
    filtrert = filtrert.filter(h => h.status === statusFilter);
  }
  if (prioritetFilter) {
    filtrert = filtrert.filter(h => h.prioritet === prioritetFilter);
  }


  statTotal.textContent = alleHendelser.length;
  statHoy.textContent = alleHendelser.filter(h => h.prioritet === "Høy").length;
  statUnder.textContent = alleHendelser.filter(h => h.status === "Under behandling").length;
  statLost.textContent = alleHendelser.filter(h => h.status === "Løst").length;

  if (filtrert.length === 0) {
    tabellBody.innerHTML = "<tr><td colspan='6'>Ingen hendelser funnet</td></tr>";
    return;
  }

  let html = "";
  for (let h of filtrert) {
    let statusClass = "status-ny";
    if (h.status === "Under behandling") statusClass = "status-under";
    if (h.status === "Løst") statusClass = "status-lost";

    let prioClass = "prio-lav";
    if (h.prioritet === "Middels") prioClass = "prio-middels";
    if (h.prioritet === "Høy") prioClass = "prio-hoy";

    html += `
      <tr>
        <td>${h.tittel}</td>
        <td>${h.kategori}</td>
        <td><span class="${prioClass}">${h.prioritet}</span></td>
        <td><span class="${statusClass}">${h.status}</span></td>
        <td>${h.datoStr}</td>
        <td>
          <button class="btn btn-small btn-status" onclick="updateStatus('${h.id}', 'Under behandling')">Start</button>
          <button class="btn btn-small btn-status" onclick="updateStatus('${h.id}', 'Løst')">Løst</button>
          <button class="btn btn-small btn-danger" onclick="slettHendelse('${h.id}')">Slett</button>
        </td>
      </tr>
    `;
  }

  tabellBody.innerHTML = html;
}

async function updateStatus(id, status) {
  try {
    await hendelser.doc(id).update({ status: status });
  } catch (error) {
    alert("Feil: " + error.message);
  }
}

async function slettHendelse(id) {
  if (!confirm("Er du sikker?")) return;

  try {
    await hendelser.doc(id).delete();
  } catch (error) {
    alert("Feil: " + error.message);
  }
}

filterStatus.addEventListener("change", tegnTabell);

lastData();
