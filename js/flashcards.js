import { getCapsules, saveCapsules } from "./storage.js";

// Flashcards main setup
export function setupflashcards(capsule) {
  const container = document.getElementById("flashcardsContainer");
  if (!container) return;

  // small intro & flashcards 
  container.innerHTML = `
    <h5 class="mb-3">Flashcards</h5>
    <div id="flashPlayer" class="text-center mb-3"></div>
    <div class="mb-3">
      <input type="text" id="flashFront" class="form-control mb-2" placeholder="Front text">
      <input type="text" id="flashBack" class="form-control mb-2" placeholder="Back text">
      <button class="btn btn-outline-success w-100" id="addFlashBtn">Add Flashcard</button>
    </div>
    <div id="flashList" class="mt-3"></div>
  `;

  // load capsule data
  let data = getCapsules();
  let current = data.find(c => c.id === capsule.id);
  let flashcards = current.flashcards || [];

  // simple list renderer
  function renderList() {
    const list = document.getElementById("flashList");
    list.innerHTML = "";
    if (!flashcards.length) {
      list.innerHTML = `<p class="text-muted">No flashcards added yet.</p>`;
      return;
    }
    flashcards.forEach((f, i) => {
      const item = document.createElement("div");
      item.className = "card p-2 mb-2";
      item.innerHTML = `
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <strong>${i + 1}.</strong> ${f.front} → ${f.back}
          </div>
          <button class="btn btn-sm btn-outline-danger removeFlash" data-i="${i}">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>`;
      list.appendChild(item);
    });
  }

  renderList();

  // add flashcard
  document.getElementById("addFlashBtn").addEventListener("click", () => {
    const front = document.getElementById("flashFront").value.trim();
    const back = document.getElementById("flashBack").value.trim();
    if (!front || !back) {
      alert("Please fill both sides!");
      return;
    }
    flashcards.push({ front, back });
    document.getElementById("flashFront").value = "";
    document.getElementById("flashBack").value = "";
    renderList();
    saveData();
  });

  // remove flashcard
  document.getElementById("flashList").addEventListener("click", e => {
    if (e.target.closest(".removeFlash")) {
      const i = e.target.closest(".removeFlash").dataset.i;
      flashcards.splice(i, 1);
      renderList();
      saveData();
        const player = document.getElementById("flashPlayer");
    if (flashcards.length === 0 && player) {
      player.innerHTML = `<p class="text-muted">No flashcards available.</p>`;
    }
    }
    showFlashPlayer();
   
  });

  // save changes
  function saveData() {
    let all = getCapsules();
    const target = all.find(c => c.id === capsule.id);
    if (target) {
      target.flashcards = flashcards;
      saveCapsules(all);
    }
  }

  // start player view
  if (flashcards.length > 0) showFlashPlayer();

  // simple flashcard player
  function showFlashPlayer() {
    const player = document.getElementById("flashPlayer");
    let knownCards = flashcards.filter(f => f.known).length;
    let index = 0;
    let flipped = false;

    function renderCard() {
       if (!flashcards.length) {
    player.innerHTML = `<p class="text-muted">No flashcards available.</p>`;
    return;
  }
      const card = flashcards[index];
       const progress = Math.round((knownCards / flashcards.length) * 100);
      player.innerHTML = `
      <div class="progress mb-3" style="height: 10px;">
  <div class="progress-bar bg-success" role="progressbar" style="width: ${progress}%" 
       aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100"></div>
</div>
<p class="text-muted small">${knownCards} / ${flashcards.length} cards known (${progress}%)</p>

        <div class="flashcard mb-3">
          <div class="flash-inner ${flipped ? "flipped" : ""}">
            <div class="flash-front">${card.front}</div>
            <div class="flash-back">${card.back}</div>
          </div>
        </div>
        <div class="d-flex justify-content-center gap-2">
          <button id="prevCard" class="btn btn-3 btn-outline-light btn-sm">Prev</button>
          <button id="flipCard" class="btn  btn-outline-primary btn-sm">Flip</button>
          <button id="nextCard" class="btn  btn-3 btn-outline-light btn-sm">Next</button>
        </div>
        <div class="mt-3">
          <button id="knowBtn" class="btn btn-outline-success btn-sm">I Know</button>
          <button id="dontKnowBtn" class="btn btn-outline-danger btn-sm">I Don't Know</button>
        </div>
      `;

      // flip animation
      player.querySelector("#flipCard").addEventListener("click", () => {
        flipped = !flipped;
        player.querySelector(".flash-inner").classList.toggle("flipped");
      });

      // navigation
      player.querySelector("#nextCard").addEventListener("click", () => {
        if (index < flashcards.length - 1) index++;
        flipped = false;
        renderCard();
      });

      player.querySelector("#prevCard").addEventListener("click", () => {
        if (index > 0) index--;
        flipped = false;
        renderCard();
      });

      // feedback
     // I Know / I Don't Know
    player.querySelector("#knowBtn").addEventListener("click", () => {
      flashcards[index].known = true;
      knownCards = flashcards.filter(f => f.known).length;
      saveData();
      if (index < flashcards.length - 1) index++;
      renderCard();
    });

    player.querySelector("#dontKnowBtn").addEventListener("click", () => {
      flashcards[index].known = false;
      saveData();
      if (index < flashcards.length - 1) index++;
      renderCard();
    });
        // feedback
      player.querySelector("#knowBtn").addEventListener("click", () => {
        alert("Good job! 👍");
      });
      player.querySelector("#dontKnowBtn").addEventListener("click", () => {
        alert("Try again later 😅");
      });
  }

  renderCard();
}}