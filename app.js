const sheetID = "1-FZVnDsaP6YKZy6R3b4dj5-4BzmefEccusgPYvRuy94";

function getSheetUrl(){
  return `https://opensheet.elk.sh/${sheetID}/Feuille%201`;
}

function getHistoryUrl(){
  return `https://opensheet.elk.sh/${sheetID}/Historique`;
}

const stockUrl = "https://script.google.com/macros/s/AKfycbweDQoeUCJ6nwF-zasiRK3iDD77IhOM0Voi45TcghmWhHvkihOfW3FVRkJvCOwf3_91/exec";

let allWines = [];
let fullHistory = [];

function texteVin(vin){
  return (
    (vin["Couleur/Type"] || "") + " " +
    (vin["Région/Pays"] || "") + " " +
    (vin["Vin"] || "") + " " +
    (vin["Particularités"] || "")
  ).toLowerCase();
}

function accords(vin){
  const texte = texteVin(vin);
  if(texte.includes("champagne")) return "🥂 Apéritif, fruits de mer, saumon fumé, sushi, volaille fine.";
  if(texte.includes("blanc")) return "🐟 Poisson, fondue, raclette, fromage frais, volaille, apéritif.";
  if(texte.includes("rouge") && texte.includes("bordeaux")) return "🥩 Viande rouge, entrecôte, agneau, gibier, fromages affinés.";
  if(texte.includes("rouge") && texte.includes("italie")) return "🍝 Pâtes, pizza, viande mijotée, charcuterie, parmesan.";
  if(texte.includes("rouge")) return "🍖 Viande rouge, grillades, plats mijotés, fromage.";
  return "🍽️ Accord polyvalent : apéritif, fromage, plat convivial.";
}

function cepages(vin){
  const texte = texteVin(vin);
  if(texte.includes("bordeaux")) return "Cabernet Sauvignon, Merlot";
  if(texte.includes("champagne")) return "Pinot Noir, Chardonnay, Meunier";
  if(texte.includes("bourgogne")) return "Pinot Noir ou Chardonnay";
  if(texte.includes("barolo")) return "Nebbiolo";
  if(texte.includes("rioja")) return "Tempranillo";
  if(texte.includes("sancerre")) return "Sauvignon Blanc";
  if(texte.includes("pinot noir")) return "Pinot Noir";
  if(texte.includes("petite arvine")) return "Petite Arvine";
  if(texte.includes("amarone")) return "Corvina, Rondinella, Molinara";
  if(texte.includes("chianti")) return "Sangiovese";
  if(texte.includes("blanc")) return "Assemblage de cépages blancs";
  if(texte.includes("rouge")) return "Assemblage de cépages rouges";
  return "Cépages à déterminer";
}

function garde(vin){
  const annee = parseInt(vin["Millésime"]);
  const texte = texteVin(vin);
  if(!annee) return "ℹ️ Garde non calculée.";

  const age = new Date().getFullYear() - annee;

  if(texte.includes("champagne")) return age >= 10 ? "🔔 À boire bientôt." : "✅ Encore quelques années possibles.";
  if(texte.includes("blanc")) return age >= 6 ? "🔔 À boire maintenant." : "✅ Encore frais.";

  if(texte.includes("bordeaux") || texte.includes("barolo") || texte.includes("grand cru")){
    if(age >= 12) return "🔔 Très belle fenêtre de dégustation.";
    if(age >= 6) return "✅ Peut commencer à être ouvert.";
    return "⏳ Peut encore attendre.";
  }

  if(texte.includes("rouge")){
    if(age >= 8) return "🔔 À boire bientôt.";
    if(age >= 4) return "✅ Bon moment pour ouvrir.";
    return "⏳ Encore jeune.";
  }

  return "ℹ️ À vérifier selon le vin.";
}

function updateStats(wines){
  let total = 0;
  let rouges = 0;
  let blancs = 0;
  let champagnes = 0;
  let mousseux = 0;
  let liquoreux = 0;
  let valeurTotale = 0;
  let valeurCaveVoute = 0;
  let valeurCaveBuanderie = 0;
  let valeurFrigo = 0;

  wines.forEach(vin=>{
    const qte = Number(vin["Quantité"] || 0);
    const type = (vin["Couleur/Type"] || "").toLowerCase();
    const prix = Number(vin["Prix estimé"] || 0);
    const emplacement = (vin["Emplacement"] || "").toLowerCase();

    total += qte;
    valeurTotale += prix * qte;

    if(type.includes("rouge")) rouges += qte;
    if(type.includes("blanc")) blancs += qte;
    if(type.includes("champagne")) champagnes += qte;
    if(type.includes("mousseux") || type.includes("pétillant") || type.includes("petillant")) mousseux += qte;
    if(type.includes("liquoreux") || type.includes("moelleux") || type.includes("doux")) liquoreux += qte;

    if(emplacement.includes("voûte")) valeurCaveVoute += prix * qte;
    if(emplacement.includes("cave buanderie")) valeurCaveBuanderie += prix * qte;
    if(emplacement.includes("frigo")) valeurFrigo += prix * qte;
  });

  const prixMoyen = total > 0 ? (valeurTotale / total).toFixed(2) : 0;

  document.getElementById("statsBox").innerHTML = `
    🍾 Total : ${total} bouteilles<br>
    🍷 Rouges : ${rouges}<br>
    🥂 Blancs : ${blancs}<br>
    🍾 Champagnes : ${champagnes}<br>
    ✨ Mousseux : ${mousseux}<br>
    🍯 Liquoreux : ${liquoreux}<br><br>

    💰 Valeur totale : ${valeurTotale.toFixed(2)} CHF<br>
    🏠 Cave à voûte : ${valeurCaveVoute.toFixed(2)} CHF<br>
    🏠 Cave buanderie : ${valeurCaveBuanderie.toFixed(2)} CHF<br>
    🏠 Frigo buanderie : ${valeurFrigo.toFixed(2)} CHF<br><br>

    📊 Prix moyen bouteille : ${prixMoyen} CHF
  `;
}

async function loadHistory(){
  try{
    const response = await fetch(getHistoryUrl(), { cache:"no-store" });
    const data = await response.json();

    fullHistory = data.slice().reverse();
    const derniers = fullHistory.slice(0, 3);

    document.getElementById("historyBox").innerHTML =
      "<h3>📜 Derniers mouvements</h3>" +
      derniers.map(item => `
        <div style="margin-bottom:10px;">
          ${item["Date"] || ""}<br>
          <b>${item["Action"] || ""}</b><br>
          ${item["Vin"] || ""}
        </div>
      `).join("") +
      `<button onclick="openHistoryModal()">Voir tout l’historique</button>`;
  }
  catch(error){
    document.getElementById("historyBox").innerHTML = "Historique indisponible.";
  }
}

function openHistoryModal(){
  document.getElementById("modalContent").innerHTML = `
    <h2>📜 Historique complet</h2>
    ${
      fullHistory.length
      ? fullHistory.map(item => `
        <div class="info">
          ${item["Date"] || ""}<br>
          <b>${item["Action"] || ""}</b> — ${item["Vin"] || ""}<br>
          ${item["Emplacement source"] || ""}
          ${item["Emplacement destination"] ? " → " + item["Emplacement destination"] : ""}
        </div><hr>
      `).join("")
      : "Aucun historique."
    }
    <button class="close" onclick="closeModal()">Fermer</button>
  `;

  document.getElementById("wineModal").style.display = "block";
}

function scoreRepas(vin, repas){
  const texte = texteVin(vin);
  let score = 0;

  if(repas === "viande" && texte.includes("rouge")) score += 3;
  if(repas === "viande" && (texte.includes("bordeaux") || texte.includes("barolo"))) score += 2;
  if(repas === "poisson" && texte.includes("blanc")) score += 3;
  if(repas === "poisson" && texte.includes("champagne")) score += 2;
  if(repas === "fromage" && (texte.includes("blanc") || texte.includes("rouge"))) score += 2;
  if(repas === "fromage" && texte.includes("suisse")) score += 2;
  if(repas === "apero" && (texte.includes("champagne") || texte.includes("blanc"))) score += 3;
  if(repas === "italien" && (texte.includes("italie") || texte.includes("chianti") || texte.includes("amarone"))) score += 4;
  if(repas === "italien" && texte.includes("rouge")) score += 1;
  if(repas === "dessert" && (texte.includes("doux") || texte.includes("moelleux"))) score += 4;
  if(repas === "dessert" && texte.includes("champagne")) score += 1;

  return score;
}

function afficherSuggestion(vin, prefixe){
  document.getElementById("suggestionBox").innerHTML = `
    ${prefixe} <b>${vin["Vin"]}</b><br>
    ${vin["Millésime"] || ""} • ${vin["Couleur/Type"] || ""} • ${vin["Région/Pays"] || ""}<br>
    ${garde(vin)}<br>
    ${accords(vin)}<br><br>
    <button onclick='openModal(allWines[${allWines.indexOf(vin)}])'>
      Voir la fiche complète
    </button>
  `;
}

function suggestMeal(){
  const repas = document.getElementById("mealSelect").value;
  if(!repas) return;

  const choix = allWines
    .filter(v => Number(v["Quantité"] || 0) > 0)
    .map(v => ({vin:v, score:scoreRepas(v, repas)}))
    .filter(x => x.score > 0)
    .sort((a,b) => b.score - a.score)[0];

  if(choix){
    afficherSuggestion(choix.vin, "🍽️ Suggestion :");
  } else {
    document.getElementById("suggestionBox").innerHTML = "Aucun accord évident trouvé dans la cave.";
  }
}

function suggestTonight(){
  const dispo = allWines.filter(v => Number(v["Quantité"] || 0) > 0);
  if(dispo.length === 0) return;

  const priorite = dispo.filter(v => garde(v).includes("🔔"));
  const liste = priorite.length ? priorite : dispo;
  const vin = liste[Math.floor(Math.random() * liste.length)];

  afficherSuggestion(vin, "🤖 Ce soir, je proposerais :");
}

function openModal(vin){
  document.getElementById("modalContent").innerHTML = `
    <h2>${vin["Vin"] || ""}</h2>

    <div class="info">
      🍷 Type : ${vin["Couleur/Type"] || ""}<br>
      📅 Millésime : ${vin["Millésime"] || ""}<br>
      📦 Stock : ${vin["Quantité"] || ""}<br>
      🍾 Contenance : ${vin["Contenance"] || ""}<br>
      🌍 Région/Pays : ${vin["Région/Pays"] || ""}<br>
      📍 Emplacement : ${vin["Emplacement"] || ""}<br>
      ⭐ Particularités : ${vin["Particularités"] || ""}<br>
      💰 Prix estimé : ${vin["Prix estimé"] || ""} CHF<br>
      💵 Valeur ligne : ${vin["Valeur ligne"] || ""} CHF<br>

      🎁 Offert par : ${vin["Offert par"] || ""}<br>
      <button class="close gold" onclick='modifierOffertPar(${JSON.stringify(vin["Vin"] || "")}, ${JSON.stringify(vin["Emplacement"] || "")}, ${JSON.stringify(vin["Offert par"] || "")})'>
        ✏️ Modifier offert par
      </button><br>

      🎉 Occasion : ${vin["Occasion"] || ""}<br>
      📥 Date d’entrée : ${vin["Date d’entrée"] || ""}<br>

      📝 Notes perso : ${vin["Notes perso"] || ""}<br>
      <button class="close gold" onclick='modifierNotesPerso(${JSON.stringify(vin["Vin"] || "")}, ${JSON.stringify(vin["Emplacement"] || "")}, ${JSON.stringify(vin["Notes perso"] || "")})'>
        ✏️ Modifier notes perso
      </button>
    </div>

    <h3>🔔 Alerte de garde</h3>
    <div class="info">${garde(vin)}</div>

    <h3>🍇 Cépages</h3>
    <div class="info">${cepages(vin)}</div>

    <h3>🍷 Accords mets/vins</h3>
    <div class="info">${accords(vin)}</div>

    <a class="photoLink" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent((vin['Vin'] || '') + ' ' + (vin['Millésime'] || ''))}" target="_blank">
      📸 Chercher une photo
    </a>

    <button class="close gold" onclick='gererBouteille(${JSON.stringify(vin["Vin"] || "")}, ${JSON.stringify(vin["Emplacement"] || "")})'>
      📦 Gérer cette bouteille
    </button>

    <a class="photoLink chatLink"
    href="https://chat.openai.com/?q=${encodeURIComponent('Donne-moi des informations détaillées sur le vin ' + vin['Vin'] + ' ' + vin['Millésime'])}"
    target="_blank">
      🤖 Demander plus d'infos à ChatGPT
    </a>

    <button class="close" onclick="closeModal()">
      Fermer la fiche
    </button>
  `;

  document.getElementById("wineModal").style.display = "block";
}

function closeModal(){
  document.getElementById("wineModal").style.display = "none";
}

async function loadWines(){
  const response = await fetch(getSheetUrl(), { cache: "no-store" });
  const data = await response.json();

  allWines = data;

  buildCaveSelect();
  applyFilters();
  loadHistory();
}

function buildCaveSelect(){
  const caveSelect = document.getElementById("caveSelect");
  caveSelect.innerHTML = `<option value="">🏠 Toutes les caves</option>`;

  const caves = [...new Set(
    allWines
      .map(v => v["Emplacement"])
      .filter(Boolean)
  )];

  caves.sort();

  caves.forEach(cave=>{
    const option = document.createElement("option");
    option.value = cave;
    option.textContent = "🏠 " + cave;
    caveSelect.appendChild(option);
  });
}

function renderWines(wines){
  const wineList = document.getElementById("wineList");
  wineList.innerHTML = "";

  wines
    .filter(vin => Number(vin["Quantité"] || 0) > 0)
    .forEach(vin=>{
      const card = document.createElement("div");
      card.className = "card";

      card.innerHTML = `
        <h2>${vin["Vin"] || ""}</h2>
        <div class="info">
          🍷 ${vin["Couleur/Type"] || ""}<br>
          📅 ${vin["Millésime"] || ""}<br>
          📦 Stock : ${vin["Quantité"] || ""}<br>
          🌍 ${vin["Région/Pays"] || ""}<br>
          📍 ${vin["Emplacement"] || ""}
          ${garde(vin).includes("🔔") ? `<div class="alert">${garde(vin)}</div>` : ""}
        </div>
      `;

      card.onclick = () => openModal(vin);
      wineList.appendChild(card);
    });
}

function applyFilters(){
  const cave = document.getElementById("caveSelect").value;
  const search = document.getElementById("search").value.toLowerCase();

  const filtered = allWines.filter(vin=>{
    const matchCave = cave === "" || vin["Emplacement"] === cave;
    const matchSearch = JSON.stringify(vin).toLowerCase().includes(search);
    return matchCave && matchSearch;
  });

  renderWines(filtered);
  updateStats(filtered);
}

function gererBouteille(nomVin, emplacement){
  const choix = prompt(
    "Que veux-tu faire avec cette bouteille ?\n\n" +
    "1 = Consommée 🍷\n" +
    "2 = Offerte 🎁\n" +
    "3 = Déplacer 🔄\n\n" +
    nomVin
  );

  if(!choix) return;

  let action = "";
  let destination = "";

  if(choix === "1"){
    action = "consume";
  }
  else if(choix === "2"){
    action = "gift";
  }
  else if(choix === "3"){
    const choixCave = prompt(
      "Déplacer vers quelle cave ?\n\n" +
      "1 = Frigo buanderie\n" +
      "2 = Cave buanderie\n" +
      "3 = Cave à voûte"
    );

    if(!choixCave) return;

    if(choixCave === "1") destination = "Frigo buanderie";
    else if(choixCave === "2") destination = "Cave buanderie";
    else if(choixCave === "3") destination = "Cave à voûte";
    else{
      alert("Choix invalide.");
      return;
    }

    action = "move";
  }
  else{
    alert("Choix invalide.");
    return;
  }

  if(confirm(
    "🍷 Gestion bouteille\n\n" +
    "Vin : " + nomVin + "\n" +
    "Emplacement actuel : " + emplacement + "\n" +
    (action === "move" ? "Nouvel emplacement : " + destination + "\n" : "") +
    "\nConfirmer l'action ?"
  )){
    fetch(stockUrl, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body:
        "vin=" + encodeURIComponent(nomVin) +
        "&emplacement=" + encodeURIComponent(emplacement) +
        "&action=" + encodeURIComponent(action) +
        "&destination=" + encodeURIComponent(destination)
    });

    alert("Modification enregistrée 🍷");
    closeModal();

    setTimeout(()=>{ loadWines(); },3000);
    setTimeout(()=>{ loadWines(); },7000);
  }
}

function modifierOffertPar(vin, emplacement, valeurActuelle){
  const nouveau = prompt("🎁 Offert par :", valeurActuelle || "");
  if(nouveau === null) return;
  updateField(vin, emplacement, "Offert par", nouveau);
}

function modifierNotesPerso(vin, emplacement, valeurActuelle){
  const nouveau = prompt("📝 Notes perso :", valeurActuelle || "");
  if(nouveau === null) return;
  updateField(vin, emplacement, "Notes perso", nouveau);
}

function updateField(vin, emplacement, field, value){
  const data = new URLSearchParams();

  data.append("action", "updateField");
  data.append("vin", vin);
  data.append("emplacement", emplacement);
  data.append("field", field);
  data.append("value", value);

  fetch(stockUrl,{
    method:"POST",
    mode:"no-cors",
    body:data
  });

  alert("Modification enregistrée 🍷");
  closeModal();

  setTimeout(()=>{ loadWines(); },3000);
  setTimeout(()=>{ loadWines(); },7000);
}

function filterWine(term){
  document.querySelectorAll(".card").forEach(card=>{
    card.style.display = card.innerText.includes(term) || term === "" ? "block" : "none";
  });
}

function resetFilters(){
  document.getElementById("search").value = "";
  document.getElementById("caveSelect").value = "";
  document.getElementById("mealSelect").value = "";

  renderWines(allWines);
  updateStats(allWines);

  document.getElementById("suggestionBox").innerHTML =
    "Choisis une cave, un repas ou demande une suggestion 🍷";
}

const PASSWORD = "Vin2026%";

function checkPassword(){
  const input = document.getElementById("passwordInput").value;

  if(input === PASSWORD){
    localStorage.setItem("wineAuth", "ok");
    document.getElementById("loginScreen").style.display = "none";
  }
  else{
    alert("Mot de passe incorrect 🍷");
  }
}

window.addEventListener("load", ()=>{
  if(localStorage.getItem("wineAuth") === "ok"){
    const login = document.getElementById("loginScreen");
    if(login){
      login.style.display = "none";
    }
  }
});

document.getElementById("search").addEventListener("keyup", applyFilters);

document.getElementById("wineModal").addEventListener("click", function(e){
  if(e.target.id === "wineModal"){
    closeModal();
  }
});


// ==========================================
// V1.2 — EDITION ELEGANCE
// ==========================================

let activeFilter = "";

const wineColors = {
  "Rouge": "#72243b",
  "Blanc": "#c7b477",
  "Rosé": "#d998a7",
  "Champagne": "#b59a76",
  "Mousseux": "#839b8b",
  "Liquoreux": "#d5a05b",
  "Orange": "#cb793b",
  "Autre": "#a69b90"
};

function normalizeText(value){
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getWineType(vin){

  const type = normalizeText(vin["Couleur/Type"]);

  if(type.includes("champagne")) return "Champagne";

  if(/mousseux|petillant|prosecco|cremant|cava/.test(type))
    return "Mousseux";

  if(/liquoreux|moelleux|doux/.test(type))
    return "Liquoreux";

  if(type.includes("orange")) return "Orange";
  if(type.includes("rose")) return "Rosé";
  if(type.includes("rouge")) return "Rouge";
  if(type.includes("blanc")) return "Blanc";

  return "Autre";
}

function formatCHF(value){
  return Number(value || 0).toLocaleString("fr-CH", {
    minimumFractionDigits:2,
    maximumFractionDigits:2
  }) + " CHF";
}

function wineNumber(value){
  const number = Number(
    String(value || "0")
      .replace(/[\s'’]/g, "")
      .replace(",", ".")
  );

  return Number.isFinite(number) ? number : 0;
}

function safeText(value){
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ==========================================
// STATISTIQUES
// ==========================================

function updateStats(wines){

  const statsOpen =
    document.getElementById("statsDetails")?.open || false;

  const moneyOpen =
    document.getElementById("moneyDetails")?.open || false;

  let total = 0;
  let valeurTotale = 0;
  let valeurCaveVoute = 0;
  let valeurCaveBuanderie = 0;
  let valeurFrigo = 0;

  const types = {};

  Object.keys(wineColors).forEach(type=>{
    types[type] = 0;
  });

  wines.forEach(vin=>{

    const qte = Math.max(0, wineNumber(vin["Quantité"]));
    const prix = wineNumber(vin["Prix estimé"]);
    const type = getWineType(vin);
    const emplacement = normalizeText(vin["Emplacement"]);

    total += qte;
    valeurTotale += prix * qte;

    types[type] += qte;

    if(emplacement.includes("voute"))
      valeurCaveVoute += prix * qte;

    if(emplacement.includes("cave buanderie"))
      valeurCaveBuanderie += prix * qte;

    if(emplacement.includes("frigo"))
      valeurFrigo += prix * qte;

  });

  const prixMoyen = total > 0
    ? valeurTotale / total
    : 0;

  const autres = total - types.Rouge - types.Blanc;

  const graphique = Object.entries(types)
    .filter(([type,qte]) => qte > 0)
    .map(([type,qte]) => `
      <div
        title="${type} : ${qte}"
        style="
          width:${qte / total * 100}%;
          background:${wineColors[type]};
        ">
      </div>
    `).join("");

  const detailsTypes = Object.entries(types)
    .map(([type,qte]) => `
      <div class="statLine">
        <span>
          <span class="colorDot"
          style="background:${wineColors[type]}"></span>
          ${type}
        </span>
        <strong>${qte}</strong>
      </div>
    `).join("");

  document.getElementById("statsBox").innerHTML = `

    <div class="collectionLabel">
      Ma collection
    </div>

    <div class="collectionTotal">
      ${total} ${total === 1 ? "bouteille" : "bouteilles"}
    </div>

    <div class="wineChart">
      ${graphique}
    </div>

    <div class="chartLegend">
      <span>${types.Rouge} rouges</span>
      <span>${types.Blanc} blancs</span>
      <span>${autres} autres</span>
    </div>

    <details class="statDetails"
      id="statsDetails" ${statsOpen ? "open" : ""}>

      <summary>📊 Statistiques détaillées</summary>

      <div class="statContent">
        ${detailsTypes}
      </div>

    </details>

    <details class="statDetails"
      id="moneyDetails" ${moneyOpen ? "open" : ""}>

      <summary>💰 Valeur de ma cave</summary>

      <div class="statContent">

        <div class="collectionValue">
          ${formatCHF(valeurTotale)}
        </div>

        <div class="statLine">
          <span>Cave à voûte</span>
          <strong>${formatCHF(valeurCaveVoute)}</strong>
        </div>

        <div class="statLine">
          <span>Cave buanderie</span>
          <strong>${formatCHF(valeurCaveBuanderie)}</strong>
        </div>

        <div class="statLine">
          <span>Frigo buanderie</span>
          <strong>${formatCHF(valeurFrigo)}</strong>
        </div>

        <div class="statLine">
          <span>Prix moyen</span>
          <strong>${formatCHF(prixMoyen)}</strong>
        </div>

      </div>

    </details>

  `;
}

// ==========================================
// CONSERVATION DU FILTRE CAVE
// ==========================================

function buildCaveSelect(){

  const caveSelect = document.getElementById("caveSelect");
  const ancienneCave = caveSelect.value;

  caveSelect.innerHTML =
    `<option value="">🏠 Toutes les caves</option>`;

  const caves = [...new Set(
    allWines
      .map(v => v["Emplacement"])
      .filter(Boolean)
  )].sort();

  caves.forEach(cave=>{

    const option = document.createElement("option");

    option.value = cave;
    option.textContent = "🏠 " + cave;

    caveSelect.appendChild(option);

  });

  if(caves.includes(ancienneCave)){
    caveSelect.value = ancienneCave;
  }
}

// ==========================================
// CARTES BOUTEILLES
// ==========================================

function renderWines(wines){

  const wineList = document.getElementById("wineList");

  wineList.innerHTML = "";

  const disponibles = wines.filter(
    vin => wineNumber(vin["Quantité"]) > 0
  );

  if(disponibles.length === 0){

    wineList.innerHTML = `
      <div class="actionBox">
        Aucun vin trouvé.
      </div>
    `;

    return;
  }

  disponibles.forEach(vin=>{

    const type = getWineType(vin);
    const qte = wineNumber(vin["Quantité"]);
    const alerte = garde(vin);

    const card = document.createElement("div");

    card.className = "card wineCard";
    card.style.borderLeftColor = wineColors[type];

    card.innerHTML = `

      <h2>${safeText(vin["Vin"])}</h2>

      <div class="wineMeta">

        <span class="wineType"
        style="color:${wineColors[type]}">
          ${type}
        </span>

        <span>·</span>

        <span>${safeText(vin["Millésime"])}</span>

        <span>·</span>

        <span>
          ${qte} ${qte === 1 ? "bouteille" : "bouteilles"}
        </span>

      </div>

      <div class="wineRegion">
        ${safeText(vin["Région/Pays"])}
      </div>

      <div class="wineLocation">
        📍 ${safeText(vin["Emplacement"])}
      </div>

      ${alerte.includes("🔔")
        ? `<div class="alert">${alerte}</div>`
        : ""}

    `;

    card.onclick = () => openModal(vin);

    wineList.appendChild(card);

  });
}

// ==========================================
// RECHERCHE, FILTRES ET TRI
// ==========================================

function applyFilters(){

  const cave =
    document.getElementById("caveSelect").value;

  const search = normalizeText(
    document.getElementById("search").value
  );

  const sort =
    document.getElementById("sortSelect")?.value || "";

  const filtered = allWines.filter(vin=>{

    const matchCave =
      cave === "" || vin["Emplacement"] === cave;

    const matchSearch =
      normalizeText(JSON.stringify(vin)).includes(search);

    let matchType = true;

    if(activeFilter === "Suisse"){

      matchType = normalizeText(
        vin["Région/Pays"]
      ).includes("suisse");

    }
    else if(activeFilter !== ""){

      matchType = getWineType(vin) === activeFilter;

    }

    return matchCave && matchSearch && matchType;

  });

  switch(sort){

    case "nameAsc":
      filtered.sort((a,b)=>
        String(a["Vin"] || "").localeCompare(
          String(b["Vin"] || ""), "fr"
        )
      );
      break;

    case "nameDesc":
      filtered.sort((a,b)=>
        String(b["Vin"] || "").localeCompare(
          String(a["Vin"] || ""), "fr"
        )
      );
      break;

    case "yearAsc":
      filtered.sort((a,b)=>
        wineNumber(a["Millésime"]) -
        wineNumber(b["Millésime"])
      );
      break;

    case "yearDesc":
      filtered.sort((a,b)=>
        wineNumber(b["Millésime"]) -
        wineNumber(a["Millésime"])
      );
      break;

    case "priceAsc":
      filtered.sort((a,b)=>
        wineNumber(a["Prix estimé"]) -
        wineNumber(b["Prix estimé"])
      );
      break;

    case "priceDesc":
      filtered.sort((a,b)=>
        wineNumber(b["Prix estimé"]) -
        wineNumber(a["Prix estimé"])
      );
      break;

    case "quantityDesc":
      filtered.sort((a,b)=>
        wineNumber(b["Quantité"]) -
        wineNumber(a["Quantité"])
      );
      break;

  }

  renderWines(filtered);
  updateStats(filtered);
  updateFilterButtons();
}

function updateFilterButtons(){

  document.querySelectorAll(".filters button")
    .forEach(button=>{

      const action =
        button.getAttribute("onclick") || "";

      const selected =
        action === `filterWine('${activeFilter}')`;

      button.classList.toggle("active", selected);

    });
}

function filterWine(term){

  activeFilter = term;
  applyFilters();

}

function resetFilters(){

  activeFilter = "";

  document.getElementById("search").value = "";
  document.getElementById("caveSelect").value = "";
  document.getElementById("mealSelect").value = "";

  const sortSelect =
    document.getElementById("sortSelect");

  if(sortSelect){
    sortSelect.value = "";
  }

  document.getElementById("suggestionBox").innerHTML =
    "Choisis une cave, un repas ou demande une suggestion 🍷";

  applyFilters();
}

// ==========================================
// HISTORIQUE COMPACT
// ==========================================

async function loadHistory(){

  try{

    const response = await fetch(
      getHistoryUrl(),
      {cache:"no-store"}
    );

    const data = await response.json();

    fullHistory = data.slice().reverse();

    const derniers = fullHistory.slice(0,3);

    document.getElementById("historyBox").innerHTML =

      derniers.map(item=>`

        <div class="historyItem">

          <div class="historyDate">
            ${safeText(item["Date"])}
          </div>

          <strong>${safeText(item["Action"])}</strong>

          <div>${safeText(item["Vin"])}</div>

        </div>

      `).join("") +

      `<button onclick="openHistoryModal()">
        Voir tout l’historique
      </button>`;

  }
  catch(error){

    document.getElementById("historyBox").innerHTML =
      "Historique indisponible.";

  }
}

// Recherche compatible avec le collage sur iPhone

document.getElementById("search")
  .removeEventListener("keyup", applyFilters);

document.getElementById("search")
  .addEventListener("input", applyFilters);

// CHARGEMENT INITIAL

loadWines();
