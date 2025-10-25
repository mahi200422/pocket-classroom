import { getCapsules, saveCapsules } from "./storage.js";
import { setupflashcards } from "./flashcards.js";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("capsuleForm");

  // Form Submit
  form.addEventListener("submit", e => {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const level = document.getElementById("level").value;
    const notes = document.getElementById("notes").value.trim();
    const editId = form.dataset.editId || null;

    if (!title || !subject) {
      alert("Please fill title and subject, dude.");
      return;
    }

    let data = getCapsules();

    if (editId) {
      const index = data.findIndex(c => c.id === editId);
      if (index !== -1) {
        data[index].title = title;
        data[index].subject = subject;
        data[index].level = level;
        data[index].notes = notes;
        data[index].updatedAt = new Date().toISOString();
      }
      form.dataset.editId = "";
      form.querySelector("button[type='submit']").textContent = "Save Capsule";
    } else {
      const newCapsule = {
        id: "c" + Date.now(),
        title,
        subject,
        level,
        notes,
        flashcards: [], 
        quiz: [],
        updatedAt: new Date().toISOString()
      };
      data.push(newCapsule);
    }

    saveCapsules(data);
    form.reset();
    renderLibrary(); 
    document.querySelector('[data-section="library"]').click();
    alert("Capsule saved ok :)");
  });
});

// Time
export function timeAgo(dateStr) {
  const diff = (new Date() - new Date(dateStr)) / 1000;
  if (diff < 60) return Math.floor(diff) + " sec ago";
  if (diff < 3600) return Math.floor(diff / 60) + " min ago";
  if (diff < 86400) return Math.floor(diff / 3600) + " hrs ago";
  return Math.floor(diff / 86400) + " days ago";
}

export function renderLibrary() {
  const list = document.getElementById("capsule-list");
  if (!list) return;
  list.innerHTML = "";
  const data = getCapsules() || [];


  data.forEach(capsule => {
  const col = document.createElement("div");
  col.className = "col-md-4 mb-3";
  col.innerHTML = `
    <div class="border rounded p-3 shadow-sm">
      <div class="my-card p-3 mb-3">
        <h5>${capsule.title}</h5>
        <p>Subject: ${capsule.subject}</p>
        <p>Level: ${capsule.level}</p>
        <small>Updated: ${timeAgo(capsule.updatedAt)}</small>
        <div class="d-flex justify-content-between align-items-center mt-2">
          <div class="d-flex gap-2">
            <button class="edit-btn" data-id="${capsule.id}"><i class="fa-solid fa-pen"></i></button>
            <button class="delete-btn" data-id="${capsule.id}"><i class="fa-solid fa-trash"></i></button>
          </div>
          <button class="learn-btn" data-id="${capsule.id}">Learn</button>
        </div>
      </div>
    </div>
  `;
  list.appendChild(col);
});


  // delete
  list.addEventListener("click", e => {
    if (e.target.classList.contains("delete-btn")) {
      const id = e.target.dataset.id;
      if (confirm("Delete this capsule?")) {
        deleteCapsule(id);
      }
    }
  });

  // edit
  list.addEventListener("click", e => {
    if (e.target.classList.contains("edit-btn")) {
      editCapsule(e.target.dataset.id);
    }
  });

  // learn
  list.addEventListener("click", e => {
    if (e.target.classList.contains("learn-btn")) {
      openLearnMode(e.target.dataset.id);
    }
  });
}

export function deleteCapsule(id) {
  const data = getCapsules().filter(c => c.id !== id);
  saveCapsules(data);
  renderLibrary();
}

export function showAllNotes(data) {
  document.querySelectorAll("section").forEach(s => s.classList.add("d-none"));
  const learn = document.getElementById("learn");
  learn.classList.remove("d-none");

  learn.innerHTML =` 
    <h3>All Notes</h3>
    <input type="text" id="searchAllNotes" class="form-control mb-2" placeholder="Search notes...">
    <ol id="allNotesList" class="list-group list-group-numbered"></ol>
    <button class="btn btn-outline-secondary mt-3" id="backToLibraryAll">Back</button>`
  ;

  const list = document.getElementById("allNotesList");
  const notes = [];
  data.forEach(c => {
    if (c.notes) {
      c.notes.split("\n").filter(n => n.trim()).forEach(n => {
        notes.push({ title: c.title, text: n });
      });
    }
  });

  if (!notes.length) {
    list.innerHTML = `<li class="list-group-item text-muted">No notes available</li>`;
  } else {
    notes.forEach(item => {
      const li = document.createElement("li");
      li.className = "list-group-item";
      li.innerHTML = `<strong>${item.title}:</strong> ${item.text}`;
      list.appendChild(li);
    });
  }

  const search = document.getElementById("searchAllNotes");
  search.addEventListener("input", e => {
    const q = e.target.value.toLowerCase();
    list.querySelectorAll("li").forEach(li => {
      li.style.display = li.textContent.toLowerCase().includes(q) ? "" : "none";
    });
  });

  document.getElementById("backToLibraryAll").addEventListener("click", () => {
    document.querySelectorAll("section").forEach(s => s.classList.add("d-none"));
    document.querySelector('[data-section="library"]').click();
  });
}

export function editCapsule(id) {
  const data = getCapsules();
  const capsule = data.find(c => c.id === id);
  const form = document.getElementById("capsuleForm");
  if (!capsule || !form) return;

  form.querySelector("#title").value = capsule.title;
  form.querySelector("#subject").value = capsule.subject;
  form.querySelector("#level").value = capsule.level;
  if (form.querySelector("#notes")) form.querySelector("#notes").value = capsule.notes || "";

  form.dataset.editId = id;
  form.querySelector("button[type='submit']").textContent = "Update Capsule";
  document.querySelector('[data-section="author"]').click();
}

export function openLearnMode(id) {
  const data = getCapsules();
  const capsule = data.find(c => c.id === id);
  if (!capsule) return;

  document.querySelectorAll("section").forEach(s => s.classList.add("d-none"));
  const learn = document.getElementById("learn");
  learn.classList.remove("d-none");

  learn.innerHTML = `
    <h3>${capsule.title}</h3>
    <p class="text-muted">${capsule.subject} - ${capsule.level}</p>

    <ul class="nav nav-tabs mb-3" id="learnTabs">
      <li class="nav-item"><a class="nav-link active" href="#" data-tab="notesTab">Notes</a></li>
      <li class="nav-item"><a class="nav-link" href="#" data-tab="flashTab">Flashcards</a></li>
      <li class="nav-item"><a class="nav-link" href="#" data-tab="quizTab">Quiz</a></li>
    </ul>

    <div id="notesTab" class="tab-content">
      <ul id="notesList" class="list-group mb-2"></ul>
      <div class="mb-2" id="addNoteContainer">
        <input type="text" id="newNoteInput" class="form-control mb-1" placeholder="Add new note...">
        <button class="btn btn-sm btn-outline-primary" id="addNoteBtn">Add Note</button>
      </div>
    </div>

    <div id="flashTab" class="tab-content d-none">
      <div id="flashcardsContainer"></div>
    </div>

    <div id="quizTab" class="tab-content d-none">
      <div id="quizFlashcardsContainer"></div>
      <div id="quizPlayerContainer" class="mt-3"></div>
      <div id="quizAuthorContainer" class="mt-3"></div>
    </div>

    <button class="btn btn-outline-secondary mt-3" id="backToLibrary">Back</button>
  `;

  setupflashcards(capsule);

  // Tab switching
  learn.querySelectorAll("#learnTabs a").forEach(tab => {
    tab.addEventListener("click", ev => {
      ev.preventDefault();
      const target = tab.dataset.tab;
      learn.querySelectorAll(".tab-content").forEach(c => c.classList.add("d-none"));
      learn.querySelectorAll("#learnTabs a").forEach(a => a.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(target).classList.remove("d-none");

      //tab to tab on mobile
      learn.scrollIntoView({behavior:"smooth"})
      if (target === "quizTab") {
      setupQuizAuthor(capsule);
      setupQuizPlayer(capsule);
    }
    });
  });

  // Back button
  document.getElementById("backToLibrary").addEventListener("click", () => {
    document.querySelectorAll("section").forEach(s => s.classList.add("d-none"));
    document.querySelector('[data-section="library"]').click();
  });
  // Notes
  const notesList = document.getElementById("notesList");
  const notes = capsule.notes ? capsule.notes.split("\n").filter(n => n.trim()) : [];
  if (!notes.length) {
    notesList.innerHTML =` <li class="list-group-item text-muted">No notes available</li>`;
  } else {
    notes.forEach(n => {
      const li = document.createElement("li");
      li.className = "list-group-item";
      li.textContent = n;
      notesList.appendChild(li);
    });
  }

  const addNoteInput = document.getElementById("newNoteInput");
  const addNoteBtn = document.getElementById("addNoteBtn");

  addNoteBtn.addEventListener("click", () => {
    const text = addNoteInput.value.trim();
    if (!text) return;
    if (!capsule.notes) capsule.notes = "";
    capsule.notes += (capsule.notes ? "\n" : "") + text;
    localStorage
    const idx = data.findIndex(c => c.id === capsule.id); 
    if (idx !== -1) {
      data[idx].notes = capsule.notes; 
      saveCapsules(data); 
    }

    saveCapsules(getCapsules());
    const li = document.createElement("li");
    li.className = "list-group-item";
    li.textContent = text;
    notesList.appendChild(li);
    addNoteInput.value = "";
  });

  notesList.addEventListener("click", e => {
    if (e.target.tagName === "LI") {
      if (confirm("Delete this note?")) {
        const textToRemove = e.target.textContent;
        capsule.notes = capsule.notes.split("\n").filter(n => n !== textToRemove).join("\n");
        saveCapsules(getCapsules());
        e.target.remove();
      }
    }
  });
  
// Quiz Author
function setupQuizAuthor(capsule) {
  const container = document.getElementById("quizAuthorContainer");
  
if (capsule.quizState && capsule.quizState.played && capsule.quiz && capsule.quiz.length > 0) {
  const all = getCapsules();
  const saved = all.find(c => c.id === capsule.id);
  if (saved && saved.quiz && saved.quiz.length !== capsule.quiz.length) {
    capsule.quizState = { played: false, score: 0 };
    saveCapsules(all);
  }
}

  if (!container) return;

  container.innerHTML = `
    <h5>Add Quiz Question</h5>
    <div class="mb-2">
      <input type="text" id="quizQuestion" class="form-control" placeholder="Question">
    </div>
    <div class="mb-2">
      <input type="text" id="quizChoiceA" class="form-control mb-1" placeholder="Choice A">
      <input type="text" id="quizChoiceB" class="form-control mb-1" placeholder="Choice B">
      <input type="text" id="quizChoiceC" class="form-control mb-1" placeholder="Choice C">
      <input type="text" id="quizChoiceD" class="form-control" placeholder="Choice D">
    </div>
    <div class="mb-2">
      <label>Correct Choice (A–D):</label>
      <input type="text" id="quizCorrect" class="form-control" min="A" max=D">
    </div>
    <div class="mb-2">
      <input type="text" id="quizExplanation" class="form-control" placeholder="Explanation (optional)">
    </div>
    <button class="btn btn-outline-success w-100" id="addQuizBtn">Add Question</button>
    <div id="quizList" class="mt-3"></div>
  `;

  if (!capsule.quiz) capsule.quiz = [];
  let quiz = capsule.quiz;

  function saveQuiz() {
    let all = getCapsules();
    const target = all.find(c => c.id === capsule.id);
    if (target) target.quiz = quiz;
    saveCapsules(all);
  }

  function renderList() {
    const list = document.getElementById("quizList");
    list.innerHTML = "";
    if (!quiz.length) {
      list.innerHTML = `<p class="text-muted">No questions yet</p>`;
      return;
    }
    quiz.forEach((q, i) => {
      const card = document.createElement("div");
      card.className = "card p-2 mb-2";
      card.innerHTML = `
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <strong>Q${i + 1}:</strong> ${q.question}<br>
            <em>Correct: ${q.correct}</em>
          </div>
          <button class="btn btn-sm btn-danger removeQuiz" data-i="${i}">x</button>
        </div>
      `;
      list.appendChild(card);
    });
  }

  renderList();

  document.getElementById("addQuizBtn").addEventListener("click", () => {
    const question = document.getElementById("quizQuestion").value.trim();
    const choices = [
      document.getElementById("quizChoiceA").value.trim(),
      document.getElementById("quizChoiceB").value.trim(),
      document.getElementById("quizChoiceC").value.trim(),
      document.getElementById("quizChoiceD").value.trim()
    ];
   const correct = document.getElementById("quizCorrect").value.trim().toUpperCase();
    const explanation = document.getElementById("quizExplanation").value.trim();
if (
  !question ||
  choices.some(c => !c) ||
  !["A", "B", "C", "D"].includes(correct)
) {
  return alert("Please fill all fields and choose a correct letter (A–D)!");
}


    quiz.push({ question, choices, correct, explanation });
    document.querySelectorAll("#quizQuestion, #quizChoiceA, #quizChoiceB, #quizChoiceC, #quizChoiceD, #quizCorrect, #quizExplanation").forEach(el => el.value = "");

    saveQuiz();
    renderList();
      // success message
  const msg = document.createElement("div");
  msg.className = "quiz-alert";
  msg.innerText = "✅ Quiz updated!";
  container.appendChild(msg);

  setTimeout(() => msg.classList.add("show"), 10); 
  setTimeout(() => msg.classList.remove("show"), 1400);
  setTimeout(() => msg.remove(), 2000); 

    setupQuizPlayer(capsule);
  });

  document.getElementById("quizList").addEventListener("click", e => {
    if (e.target.classList.contains("removeQuiz")) {
      quiz.splice(e.target.dataset.i, 1);
      saveQuiz();
      renderList();
    }
  });
}
//quiz player
function setupQuizPlayer(capsule) {
  const container = document.getElementById("quizPlayerContainer");
  if (!container) return;

  if (!capsule.quiz || capsule.quiz.length === 0) {
    container.innerHTML = "<p class='text-muted'>No quiz questions yet</p>";
    return;
  }

  
  if (!capsule.quizState) capsule.quizState = { played: false, score: 0 };

  function saveState() {
    const all = getCapsules();
    const target = all.find(c => c.id === capsule.id);
    if (target) target.quizState = capsule.quizState;
    saveCapsules(all);
  }

  let current = 0;
  let score = 0;

  function renderStart() {
    container.innerHTML = `
      <h5>${capsule.title || "Quiz"}</h5>
      <p>${capsule.quizState.played ? 
        `You scored <b>${capsule.quizState.score}%</b> last time.` : 
        "You haven’t taken this quiz yet."}</p>
      <button id="startQuizBtn" class="btn btn-outline-primary w-100">
        ${capsule.quizState.played ? "Start Quiz":"Start quiz"}
      </button>
    `;

    document.getElementById("startQuizBtn").addEventListener("click", () => {
      current = 0;
      score = 0;
      renderQuestion();
    });
  }

  function renderQuestion() {
    const q = capsule.quiz[current];
    const progress = Math.round((current / capsule.quiz.length) * 100);
    container.innerHTML = `
  <div class="progress mb-3" style="height: 8px;">
    <div class="progress-bar bg-info" style="width: ${progress}%"></div>
  </div>
  <h5>Question ${current + 1} of ${capsule.quiz.length}</h5>
  <p>${q.question}</p>
  ${q.choices.map((c, i) => {
    const letter = ['A', 'B', 'C', 'D'][i];
    return `<button class="btn btn-outline-primary mb-1 w-100 choice-btn text-start" data-i="${i}">${letter}. ${c}</button>`;
  }).join("")}
  <div id="quizFeedback" class="mt-2"></div>
`;


    container.querySelectorAll(".choice-btn").forEach(btn => {
      btn.addEventListener("click", e => {
        const idx = parseInt(e.target.dataset.i);
        const feedback = document.getElementById("quizFeedback");
        container.querySelectorAll(".choice-btn").forEach(b => b.disabled = true);
       
      const correctIndex = ['A','B','C','D'].indexOf(q.correct.toUpperCase());

if (idx === correctIndex) {
  score++;
  feedback.innerHTML = `<span class="text-success">✅ Correct!</span> ${q.explanation || ""}`;
} else {
  const correctLetter = ['A','B','C','D'][correctIndex];
  feedback.innerHTML = `<span class="text-danger">❌ Wrong!</span> Correct: <b>${correctLetter}. ${q.choices[correctIndex]}</b> ${q.explanation || ""}`;
}


        current++;
        setTimeout(() => {
          if (current < capsule.quiz.length) {
            renderQuestion();
          } else {
            finishQuiz();
          }
        }, 900);
      });
    });
  }

  function finishQuiz() {
    const percent = Math.round((score / capsule.quiz.length) * 100);
    capsule.quizState = { played: true, score: percent };
    saveState();

    container.innerHTML = `
      <h5>🎉 Quiz Finished!</h5>
      <p>Your score: <strong>${score} / ${capsule.quiz.length}</strong> (${percent}%)</p>
      <button id="retryQuizBtn" class="btn btn-outline-primary mt-2 w-100">Start Quiz </button>
      <button id="backBtn" class="btn btn-secondary mt-2 w-100">Back</button>
    `;

    document.getElementById("retryQuizBtn").addEventListener("click", () => {
      current = 0;
      score = 0;
      renderQuestion();
    });

    document.getElementById("backBtn").addEventListener("click", () => {
      renderStart();
    });
  }

  renderStart();
}
 setupQuizAuthor(capsule);
  setupQuizPlayer(capsule);

}
