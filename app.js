
/* ==========================================
   MA CAVE À VIN — V1.2.1
   ÉDITION ÉLÉGANCE
   ========================================== */

const sheetID = "1-FZVnDsaP6YKZy6R3b4dj5-4BzmefEccusgPYvRuy94";

const stockUrl = "https://script.google.com/macros/s/AKfycbweDQoeUCJ6nwF-zasiRK3iDD77IhOM0Voi45TcghmWhHvkihOfW3FVRkJvCOwf3_91/exec";

const PASSWORD = "Vin2026%";

let allWines = [];
let fullHistory = [];
let activeFilter = "";
let modificationEnCours = false;
let loadSequence = 0;
let historySequence = 0;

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

/* ==========================================
   SOURCES GOOGLE SHEETS
   ========================================== */

function getSheetUrl(){
  return `https://opensheet.elk.sh/${sheetID}/Feuille%201`;
}

function getHistoryUrl(){
  return `https://opensheet.elk.sh/${sheetID}/Historique`;
}

/* ==========================================
   FONCTIONS UTILITAIRES
   ========================================== */

function normalizeText(value){

  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

}

function wineNumber(value){

  const number = Number(
    String(value ?? "0")
      .replace(/[\s'’]/g, "")
      .replace(",", ".")
  );

  return Number.isFinite(number) ? number : 0;

}

function formatCHF(value){

  return Number(value || 0).toLocaleString("fr-CH", {
    minimumFractionDigits:2,
    maximumFractionDigits:2
  }) + " CHF";

}

function safeText(value){

  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

}

function texteVin(vin){

  return normalizeText(
    (vin["Couleur/Type"] || "") + " " +
    (vin["Région/Pays"] || "") + " " +
    (vin["Vin"] || "") + " " +
    (vin["Particularités"] || "")
  );

}

function getWineType(vin){

  const type = normalizeText(vin["Couleur/Type"]);

  if(type.includes("champagne"))
    return "Champagne";

  if(/mousseux|petillant|prosecco|cremant|cava|spumante/.test(type))
    return "Mousseux";

  if(/liquoreux|moelleux|doux/.test(type))
    return "Liquoreux";

  if(type.includes("orange"))
    return "Orange";

  if(type.includes("rose"))
    return "Rosé";

  if(type.includes("rouge"))
    return "Rouge";

  if(type.includes("blanc"))
    return "Blanc";

  return "Autre";

}

function getAvailableWines(){

  return allWines.filter(
    vin => wineNumber(vin["Quantité"]) > 0
  );

}

/* ==========================================
   ACCORDS METS ET VINS
   ========================================== */

function accords(vin){

  const texte = texteVin(vin);
  const type = getWineType(vin);

  if(type === "Champagne")
    return "🥂 Apéritif, fruits de mer, saumon fumé, sushi, volaille fine.";

  if(type === "Mousseux")
    return "🥂 Apéritif, tapas, poissons, fruits de mer.";

  if(type === "Liquoreux")
    return "🍯 Foie gras, fromage bleu, desserts fruités.";

  if(type === "Rosé")
    return "☀️ Apéritif, grillades, salades, cuisine méditerranéenne.";

  if(type === "Orange")
    return "🍊 Cuisine épicée, légumes rôtis, fromages affinés.";

  if(type === "Blanc")
    return "🐟 Poisson, fondue, raclette, fromage frais, volaille, apéritif.";

  if(type === "Rouge" && texte.includes("bordeaux"))
    return "🥩 Viande rouge, entrecôte, agneau, gibier, fromages affinés.";

  if(type === "Rouge" && texte.includes("italie"))
    return "🍝 Pâtes, pizza, viande mijotée, charcuterie, parmesan.";

  if(type === "Rouge")
    return "🍖 Viande rouge, grillades, plats mijotés, fromage.";

  return "🍽️ Accord à déterminer selon le vin.";

}

/* ==========================================
   CÉPAGES
   ========================================== */

function cepages(vin){

  const texte = texteVin(vin);
  const type = getWineType(vin);

  const connus = [
    ["cabernet sauvignon", "Cabernet Sauvignon"],
    ["cabernet franc", "Cabernet Franc"],
    ["petite arvine", "Petite Arvine"],
    ["pinot noir", "Pinot Noir"],
    ["pinot gris", "Pinot Gris"],
    ["pinot blanc", "Pinot Blanc"],
    ["sauvignon blanc", "Sauvignon Blanc"],
    ["chardonnay", "Chardonnay"],
    ["chasselas", "Chasselas"],
    ["merlot", "Merlot"],
    ["syrah", "Syrah"],
    ["gamay", "Gamay"],
    ["humagne rouge", "Humagne Rouge"],
    ["cornalin", "Cornalin"],
    ["nebbiolo", "Nebbiolo"],
    ["sangiovese", "Sangiovese"],
    ["tempranillo", "Tempranillo"],
    ["riesling", "Riesling"],
    ["savagnin", "Savagnin"],
    ["viognier", "Viognier"],
    ["grenache", "Grenache"],
    ["mourvedre", "Mourvèdre"],
    ["malbec", "Malbec"],
    ["semillon", "Sémillon"],
    ["meunier", "Meunier"],
    ["corvina", "Corvina"],
    ["rondinella", "Rondinella"],
    ["molinara", "Molinara"]
  ];

  const trouves = connus
    .filter(([mot]) => texte.includes(mot))
    .map(([,nom]) => nom);

  if(trouves.length)
    return trouves.join(", ");

  if(texte.includes("bordeaux") && type === "Rouge")
    return "Cépages typiques : Cabernet Sauvignon, Merlot, Cabernet Franc.";

  if(texte.includes("bordeaux") && type === "Blanc")
    return "Cépages typiques : Sauvignon Blanc, Sémillon.";

  if(type === "Champagne")
    return "Cépages possibles : Pinot Noir, Chardonnay, Meunier.";

  if(texte.includes("bourgogne"))
    return "Cépages possibles : Pinot Noir ou Chardonnay.";

  if(texte.includes("barolo"))
    return "Nebbiolo";

  if(texte.includes("rioja"))
    return "Cépage fréquent : Tempranillo.";

  if(texte.includes("sancerre") && type === "Blanc")
    return "Sauvignon Blanc";

  if(texte.includes("amarone"))
    return "Cépages typiques : Corvina, Corvinone, Rondinella.";

  if(texte.includes("chianti"))
    return "Cépage principal : Sangiovese.";

  return "Cépages à déterminer.";

}

/* ==========================================
   GARDE ET MATURITÉ
   ========================================== */

function garde(vin){

  const annee = parseInt(vin["Millésime"], 10);
  const texte = texteVin(vin);
  const type = getWineType(vin);

  const anneeActuelle = new Date().getFullYear();

  if(!annee || annee > anneeActuelle)
    return "ℹ️ Garde non calculée.";

  const age = anneeActuelle - annee;

  if(type === "Champagne"){

    return age >= 10
      ? "🔔 À boire bientôt."
      : "✅ Encore quelques années possibles.";

  }

  if(type === "Blanc"){

    return age >= 6
      ? "🔔 À boire maintenant."
      : "✅ Encore frais.";

  }

  if(type === "Rosé"){

    return age >= 3
      ? "🔔 À boire bientôt."
      : "✅ Encore frais.";

  }

  if(type === "Mousseux"){

    return age >= 4
      ? "🔔 À boire bientôt."
      : "✅ Encore frais.";

  }

  if(type === "Rouge"){

    if(
      texte.includes("bordeaux") ||
      texte.includes("barolo") ||
      texte.includes("grand cru")
    ){

      if(age >= 12)
        return "🔔 Très belle fenêtre de dégustation.";

      if(age >= 6)
        return "✅ Peut commencer à être ouvert.";

      return "⏳ Peut encore attendre.";

    }

    if(age >= 8)
      return "🔔 À boire bientôt.";

    if(age >= 4)
      return "✅ Bon moment pour ouvrir.";

    return "⏳ Encore jeune.";

  }

  return "ℹ️ À vérifier selon le vin.";

}

function isDrinkSoon(vin){

  return garde(vin).includes("🔔");

}

/* ==========================================
   STATISTIQUES
   ========================================== */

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
  let valeurAutres = 0;
  let aBoire = 0;

  const types = {};

  Object.keys(wineColors).forEach(type=>{
    types[type] = 0;
  });

  wines.forEach(vin=>{

    const qte = Math.max(0, wineNumber(vin["Quantité"]));
    const prix = Math.max(0, wineNumber(vin["Prix estimé"]));
    const type = getWineType(vin);
    const emplacement = normalizeText(vin["Emplacement"]);

    total += qte;
    valeurTotale += prix * qte;
    types[type] += qte;

    if(isDrinkSoon(vin))
      aBoire += qte;

    if(emplacement.includes("voute"))
      valeurCaveVoute += prix * qte;

    else if(emplacement.includes("cave buanderie"))
      valeurCaveBuanderie += prix * qte;

    else if(emplacement.includes("frigo"))
      valeurFrigo += prix * qte;

    else
      valeurAutres += prix * qte;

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

    ${aBoire > 0 ? `

      <div class="alert"
        style="cursor:pointer;"
        onclick="showDrinkSoon()">

        🔔 ${aBoire}
        ${aBoire === 1 ? "bouteille à boire bientôt" : "bouteilles à boire bientôt"}

      </div>

    ` : ""}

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

        ${valeurAutres > 0 ? `

          <div class="statLine">
            <span>Autres emplacements</span>
            <strong>${formatCHF(valeurAutres)}</strong>
          </div>

        ` : ""}

        <div class="statLine">
          <span>Prix moyen</span>
          <strong>${formatCHF(prixMoyen)}</strong>
        </div>

      </div>

    </details>

  `;

}

/* ==========================================
   HISTORIQUE
   ========================================== */

async function loadHistory(){

  const sequence = ++historySequence;

  try{

    const response = await fetch(
      getHistoryUrl(),
      {cache:"no-store"}
    );

    if(!response.ok)
      throw new Error("Historique indisponible");

    const data = await response.json();

    if(!Array.isArray(data))
      throw new Error("Historique invalide");

    if(sequence !== historySequence)
      return;

    fullHistory = data.slice().reverse();

    const derniers = fullHistory.slice(0,3);

    document.getElementById("historyBox").innerHTML =

      (derniers.length ? derniers.map(item=>`

        <div class="historyItem">

          <div class="historyDate">
            ${safeText(item["Date"])}
          </div>

          <strong>
            ${safeText(item["Action"])}
          </strong>

          <div>
            ${safeText(item["Vin"])}
          </div>

        </div>

      `).join("") : "Aucun mouvement enregistré.") +

      `<button onclick="openHistoryModal()">
        Voir tout l’historique
      </button>`;

  }
  catch(error){

    console.error(error);

    if(sequence === historySequence){

      document.getElementById("historyBox").innerHTML =
        "Historique indisponible.";

    }

  }

}

function openHistoryModal(){

  document.getElementById("modalContent").innerHTML = `

    <h2>📜 Historique complet</h2>

    ${
      fullHistory.length
      ? fullHistory.map(item => `

        <div class="info">

          ${safeText(item["Date"])}<br>

          <b>${safeText(item["Action"])}</b>
          — ${safeText(item["Vin"])}<br>

          ${safeText(item["Emplacement source"])}

          ${item["Emplacement destination"]
            ? " → " + safeText(item["Emplacement destination"])
            : ""}

        </div>

        <hr>

      `).join("")
      : "Aucun historique."
    }

    <button class="close" onclick="closeModal()">
      Fermer
    </button>

  `;

  document.getElementById("wineModal").style.display = "block";

}

/* ==========================================
   SUGGESTIONS DE VINS
   ========================================== */

function scoreRepas(vin, repas){

  const texte = texteVin(vin);
  const type = getWineType(vin);

  let score = 0;

  if(repas === "viande"){

    if(type === "Rouge")
      score += 3;

    if(type === "Rouge" &&
      (texte.includes("bordeaux") || texte.includes("barolo")))
      score += 2;

  }

  if(repas === "poisson"){

    if(type === "Blanc")
      score += 3;

    if(type === "Champagne")
      score += 2;

    if(type === "Rosé" || type === "Mousseux")
      score += 1;

  }

  if(repas === "fromage"){

    if(type === "Blanc" || type === "Rouge")
      score += 2;

    if(score > 0 && texte.includes("suisse"))
      score += 2;

  }

  if(repas === "apero"){

    if(
      type === "Champagne" ||
      type === "Blanc" ||
      type === "Mousseux" ||
      type === "Rosé"
    )
      score += 3;

  }

  if(repas === "italien"){

    if(
      texte.includes("italie") ||
      texte.includes("chianti") ||
      texte.includes("amarone")
    )
      score += 4;

    if(type === "Rouge")
      score += 1;

  }

  if(repas === "dessert"){

    if(type === "Liquoreux")
      score += 4;

    if(type === "Champagne")
      score += 1;

  }

  if(score > 0 && isDrinkSoon(vin))
    score += 1;

  return score;

}

function afficherSuggestion(vin, prefixe){

  const box = document.getElementById("suggestionBox");

  box.innerHTML = `

    ${safeText(prefixe)}
    <b>${safeText(vin["Vin"])}</b><br>

    ${safeText(vin["Millésime"])}
    • ${getWineType(vin)}
    • ${safeText(vin["Région/Pays"])}<br>

    📍 ${safeText(vin["Emplacement"])}<br>

    ${garde(vin)}<br>

    ${accords(vin)}<br><br>

    <button id="suggestionWineButton">
      Voir la fiche complète
    </button>

  `;

  document.getElementById("suggestionWineButton")
    .onclick = ()=>{

      const actuel = getAvailableWines().find(v =>

        v["Vin"] === vin["Vin"] &&
        v["Millésime"] === vin["Millésime"] &&
        v["Emplacement"] === vin["Emplacement"]

      );

      if(actuel)
        openModal(actuel);

      else
        alert("Cette bouteille n’est plus disponible.");

    };

}

function suggestMeal(){

  const repas = document.getElementById("mealSelect").value;

  if(!repas)
    return;

  const choix = getAvailableWines()
    .map(v => ({
      vin:v,
      score:scoreRepas(v, repas)
    }))
    .filter(x => x.score > 0)
    .sort((a,b) => b.score - a.score);

  if(choix.length){

    const meilleurs = choix.filter(
      x => x.score === choix[0].score
    );

    const selection = meilleurs[
      Math.floor(Math.random() * meilleurs.length)
    ];

    afficherSuggestion(
      selection.vin,
      "🍽️ Suggestion :"
    );

  }
  else{

    document.getElementById("suggestionBox").innerHTML =
      "Aucun accord évident trouvé dans la cave.";

  }

}

function suggestTonight(){

  const dispo = getAvailableWines();

  if(dispo.length === 0){

    document.getElementById("suggestionBox").innerHTML =
      "Aucune bouteille disponible.";

    return;

  }

  const priorite = dispo.filter(isDrinkSoon);

  const liste = priorite.length ? priorite : dispo;

  const vin = liste[
    Math.floor(Math.random() * liste.length)
  ];

  afficherSuggestion(
    vin,
    "🤖 Ce soir, je proposerais :"
  );

}

/* ==========================================
   FICHE BOUTEILLE
   ========================================== */

function openModal(vin){

  if(!vin)
    return;

  const prix = String(vin["Prix estimé"] ?? "").trim();

  const valeurLigne =
    wineNumber(vin["Prix estimé"]) *
    wineNumber(vin["Quantité"]);

  const recherchePhoto = encodeURIComponent(
    (vin["Vin"] || "") + " " +
    (vin["Millésime"] || "")
  );

  const rechercheChatGPT = encodeURIComponent(
    "Donne-moi des informations détaillées sur le vin " +
    (vin["Vin"] || "") + " " +
    (vin["Millésime"] || "") +
    ". Indique ses cépages, ses caractéristiques, " +
    "sa fenêtre de dégustation, ses accords mets et vins " +
    "et son prix estimé en CHF."
  );

  document.getElementById("modalContent").innerHTML = `

    <h2>${safeText(vin["Vin"])}</h2>

    <div class="info">

      🍷 Type : ${getWineType(vin)}<br>

      📅 Millésime :
      ${safeText(vin["Millésime"])}<br>

      📦 Stock :
      ${safeText(vin["Quantité"])}<br>

      🍾 Contenance :
      ${safeText(vin["Contenance"])}<br>

      🌍 Région/Pays :
      ${safeText(vin["Région/Pays"])}<br>

      📍 Emplacement :
      ${safeText(vin["Emplacement"])}<br>

      ⭐ Particularités :
      ${safeText(vin["Particularités"])}<br>

      💰 Prix estimé :
      ${prix ? formatCHF(wineNumber(prix)) : "Non renseigné"}<br>

      💵 Valeur ligne :
      ${prix ? formatCHF(valeurLigne) : "Non renseignée"}<br><br>

      🎁 Offert par :
      ${safeText(vin["Offert par"])}<br>

      <button class="close gold" id="editGiftButton">
        ✏️ Modifier offert par
      </button><br><br>

      🎉 Occasion :
      ${safeText(vin["Occasion"])}<br>

      📥 Date d’entrée :
      ${safeText(vin["Date d’entrée"])}<br><br>

      📝 Notes perso :
      ${safeText(vin["Notes perso"])}<br>

      <button class="close gold" id="editNotesButton">
        ✏️ Modifier notes perso
      </button>

    </div>

    <h3>🔔 Alerte de garde</h3>

    <div class="info">
      ${garde(vin)}
    </div>

    <div class="info" style="font-size:12px;opacity:0.7;">
      Estimation indicative selon le type et le millésime.
    </div>

    <h3>🍇 Cépages</h3>

    <div class="info">
      ${cepages(vin)}
    </div>

    <h3>🍷 Accords mets/vins</h3>

    <div class="info">
      ${accords(vin)}
    </div>

    <a class="photoLink"
      href="https://www.google.com/search?tbm=isch&q=${recherchePhoto}"
      target="_blank"
      rel="noopener noreferrer">

      📸 Chercher une photo

    </a>

    <button class="close gold" id="manageWineButton">

      📦 Gérer cette bouteille

    </button>

    <a class="photoLink chatLink"
      href="https://chat.openai.com/?q=${rechercheChatGPT}"
      target="_blank"
      rel="noopener noreferrer">

      🤖 Demander plus d'infos à ChatGPT

    </a>

    <button class="close" onclick="closeModal()">

      Fermer la fiche

    </button>

  `;

  document.getElementById("editGiftButton").onclick = ()=>{

    modifierOffertPar(
      vin["Vin"],
      vin["Emplacement"],
      vin["Offert par"]
    );

  };

  document.getElementById("editNotesButton").onclick = ()=>{

    modifierNotesPerso(
      vin["Vin"],
      vin["Emplacement"],
      vin["Notes perso"]
    );

  };

  document.getElementById("manageWineButton").onclick = ()=>{

    gererBouteille(
      vin["Vin"],
      vin["Emplacement"]
    );

  };

  document.getElementById("wineModal").style.display = "block";

}

function closeModal(){

  document.getElementById("wineModal").style.display = "none";

}

/* ==========================================
   CHARGEMENT DES BOUTEILLES
   ========================================== */

async function loadWines(){

  const sequence = ++loadSequence;

  try{

    const response = await fetch(
      getSheetUrl(),
      {cache:"no-store"}
    );

    if(!response.ok)
      throw new Error("Impossible de charger la cave");

    const data = await response.json();

    if(!Array.isArray(data))
      throw new Error("Données invalides");

    if(sequence !== loadSequence)
      return;

    allWines = data;

    buildCaveSelect();
    applyFilters();
    loadHistory();

  }
  catch(error){

    console.error(error);

    if(sequence !== loadSequence)
      return;

    if(allWines.length === 0){

      document.getElementById("statsBox").innerHTML = `

        ⚠️ Impossible de charger la cave.<br><br>

        <button onclick="loadWines()">
          🔄 Réessayer
        </button>

      `;

    }

  }

}

/* ==========================================
   SÉLECTION DES CAVES
   ========================================== */

function buildCaveSelect(){

  const caveSelect =
    document.getElementById("caveSelect");

  const ancienneCave = caveSelect.value;

  caveSelect.innerHTML =
    `<option value="">🏠 Toutes les caves</option>`;

  const caves = [...new Set([

    "Frigo buanderie",
    "Cave buanderie",
    "Cave à voûte",

    ...allWines
      .map(v => v["Emplacement"])
      .filter(Boolean)

  ])].sort();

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

/* ==========================================
   CARTES BOUTEILLES
   ========================================== */

function renderWines(wines){

  const wineList =
    document.getElementById("wineList");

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

        <span>
          ${safeText(vin["Millésime"])}
        </span>

        <span>·</span>

        <span>
          ${qte}
          ${qte === 1 ? "bouteille" : "bouteilles"}
        </span>

      </div>

      <div class="wineRegion">
        ${safeText(vin["Région/Pays"])}
      </div>

      <div class="wineLocation">
        📍 ${safeText(vin["Emplacement"])}
      </div>

      ${isDrinkSoon(vin)
        ? `<div class="alert">${alerte}</div>`
        : ""}

    `;

    card.onclick = ()=>openModal(vin);

    wineList.appendChild(card);

  });

}

/* ==========================================
   RECHERCHE, FILTRES ET TRI
   ========================================== */

function applyFilters(){

  const cave =
    document.getElementById("caveSelect").value;

  const search = normalizeText(
    document.getElementById("search").value
  );

  const sort =
    document.getElementById("sortSelect")?.value || "";

  const base = getAvailableWines().filter(vin=>{

    const matchCave =
      cave === "" || vin["Emplacement"] === cave;

    const matchSearch =
      normalizeText(JSON.stringify(vin)).includes(search);

    return matchCave && matchSearch;

  });

  const filtered = base.filter(vin=>{

    if(activeFilter === "Aboire"){

      return isDrinkSoon(vin);

    }

    if(activeFilter === "Suisse"){

      return normalizeText(
        vin["Région/Pays"]
      ).includes("suisse");

    }

    if(activeFilter !== ""){

      return getWineType(vin) === activeFilter;

    }

    return true;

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

  updateDrinkSoonCounter(base);

}

/* ==========================================
   COMPTEUR À BOIRE BIENTÔT
   ========================================== */

function updateDrinkSoonCounter(wines){

  const bouton =
    document.getElementById("drinkSoonFilter");

  if(!bouton)
    return;

  const total = wines
    .filter(isDrinkSoon)
    .reduce(
      (sum,vin)=>sum + wineNumber(vin["Quantité"]),
      0
    );

  bouton.textContent =
    `🔔 À boire bientôt (${total})`;

}

function showDrinkSoon(){

  filterWine("Aboire");

  document.getElementById("collection")
    .scrollIntoView({
      behavior:"smooth",
      block:"start"
    });

}

function updateFilterButtons(){

  document.querySelectorAll(".filters button")
    .forEach(button=>{

      const action =
        button.getAttribute("onclick") || "";

      const selected =
        action === `filterWine('${activeFilter}')`;

      button.classList.toggle("active", selected);

      if(action.startsWith("filterWine")){

        button.setAttribute(
          "aria-pressed",
          String(selected)
        );

      }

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

/* ==========================================
   ENVOI DES MODIFICATIONS
   ========================================== */

async function envoyerModification(data){

  if(modificationEnCours)
    return;

  modificationEnCours = true;

  try{

    await fetch(stockUrl, {

      method:"POST",

      mode:"no-cors",

      body:data

    });

    closeModal();

    alert("🍷 Demande de modification envoyée.");

    await new Promise(
      resolve=>setTimeout(resolve,3000)
    );

    await loadWines();

    setTimeout(loadWines,4000);

    setTimeout(loadWines,12000);

  }
  catch(error){

    console.error(error);

    alert(
      "⚠️ Impossible de confirmer l’envoi.\n" +
      "Vérifie le stock avant de réessayer."
    );

  }
  finally{

    modificationEnCours = false;

  }

}

/* ==========================================
   GESTION DU STOCK
   ========================================== */

async function gererBouteille(nomVin, emplacement){

  if(modificationEnCours)
    return;

  const choix = prompt(

    "Que veux-tu faire avec cette bouteille ?\n\n" +

    "1 = Consommée 🍷\n" +

    "2 = Offerte 🎁\n" +

    "3 = Déplacer 🔄\n\n" +

    nomVin

  );

  if(!choix)
    return;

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

    if(!choixCave)
      return;

    if(choixCave === "1")
      destination = "Frigo buanderie";

    else if(choixCave === "2")
      destination = "Cave buanderie";

    else if(choixCave === "3")
      destination = "Cave à voûte";

    else{

      alert("Choix invalide.");

      return;

    }

    if(destination === emplacement){

      alert("La bouteille se trouve déjà dans cette cave.");

      return;

    }

    action = "move";

  }
  else{

    alert("Choix invalide.");

    return;

  }

  const confirme = confirm(

    "🍷 Gestion bouteille\n\n" +

    "Vin : " + nomVin + "\n" +

    "Emplacement actuel : " + emplacement + "\n" +

    (action === "move"
      ? "Nouvel emplacement : " + destination + "\n"
      : "") +

    "\nConfirmer l'action ?"

  );

  if(!confirme)
    return;

  const data = new URLSearchParams();

  data.append("vin", nomVin);
  data.append("emplacement", emplacement);
  data.append("action", action);
  data.append("destination", destination);

  await envoyerModification(data);

}

/* ==========================================
   MODIFICATION DES INFORMATIONS
   ========================================== */

function modifierOffertPar(vin, emplacement, valeurActuelle){

  const nouveau = prompt(

    "🎁 Offert par :",

    valeurActuelle || ""

  );

  if(nouveau === null)
    return;

  updateField(

    vin,

    emplacement,

    "Offert par",

    nouveau

  );

}

function modifierNotesPerso(vin, emplacement, valeurActuelle){

  const nouveau = prompt(

    "📝 Notes perso :",

    valeurActuelle || ""

  );

  if(nouveau === null)
    return;

  updateField(

    vin,

    emplacement,

    "Notes perso",

    nouveau

  );

}

async function updateField(vin, emplacement, field, value){

  const data = new URLSearchParams();

  data.append("action", "updateField");
  data.append("vin", vin);
  data.append("emplacement", emplacement);
  data.append("field", field);
  data.append("value", value);

  await envoyerModification(data);

}

/* ==========================================
   CONNEXION
   ========================================== */

function checkPassword(){

  const input =
    document.getElementById("passwordInput").value;

  if(input === PASSWORD){

    localStorage.setItem("wineAuth", "ok");

    document.getElementById("loginScreen")
      .style.display = "none";

  }
  else{

    alert("Mot de passe incorrect 🍷");

  }

}

window.addEventListener("load", ()=>{

  if(localStorage.getItem("wineAuth") === "ok"){

    const login =
      document.getElementById("loginScreen");

    if(login){

      login.style.display = "none";

    }

  }

});

/* ==========================================
   ÉVÉNEMENTS
   ========================================== */

document.getElementById("passwordInput")
  .addEventListener("keydown", function(e){

    if(e.key === "Enter"){

      checkPassword();

    }

  });

document.getElementById("search")
  .addEventListener("input", applyFilters);

document.getElementById("wineModal")
  .addEventListener("click", function(e){

    if(e.target.id === "wineModal"){

      closeModal();

    }

  });

document.addEventListener("keydown", function(e){

  if(e.key === "Escape"){

    closeModal();

  }

});

/* ==========================================
   CHARGEMENT INITIAL
   ========================================== */

loadWines();
