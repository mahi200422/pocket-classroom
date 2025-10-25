import { getCapsules, saveCapsules } from "./storage.js";
import { renderLibrary } from "./library.js";

export function setupAuthorForm() {
  const form = document.getElementById("capsuleForm");
  if (!form) return;

  form.addEventListener("submit", e => {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const level = document.getElementById("level").value;
    const notes = document.getElementById("notes") ? document.getElementById("notes").value.trim() : ""; 
    const editId = form.dataset.editId || null;

    if (!title || !subject) {
      alert("Please fill in all fields");
      return;
    }

    let data = getCapsules();

    if (editId) {
      // Update existing capsule
      const index = data.findIndex(c => c.id === editId);
      if (index !== -1) {
        data[index].title = title;
        data[index].subject = subject;
        data[index].level = level;
        data[index].notes = notes;  
        data[index].updatedAt = new Date().toISOString();
      }
      form.dataset.editId = "";
      form.querySelector("button[type='submit']").textContent = "Add Capsule";
    } else {
      // Add new capsule
      const newCapsule = {
        id: "c" + Date.now(),
        title,
        subject,
        level,
        notes,  
        updatedAt: new Date().toISOString()
      };
      data.push(newCapsule);
    }

    saveCapsules(data);
    form.reset();
    renderLibrary();
    document.querySelector('[data-section="library"]').click();
    alert("Capsule saved successfully!");
  });
}
