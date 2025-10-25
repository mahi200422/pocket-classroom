
import { renderLibrary, showAllNotes } from "./library.js";
import { setupAuthorForm } from "./author.js";
import { initSampleData } from "./storage.js";
initSampleData();


const links = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("section");

links.forEach(link => {
  link.addEventListener("click", e => {
    e.preventDefault();
    const target = link.getAttribute("data-section");

    
    if (target === "learn") {
      sections.forEach(sec => sec.classList.add("d-none"));
      const learnSection = document.getElementById("learn");
      learnSection.classList.remove("d-none");

      
      import("./library.js").then(mod => {
        const data = JSON.parse(localStorage.getItem("pc_capsules_index") || "[]");
        mod.showAllNotes(data);
      });
      return;
    }

    sections.forEach(sec => sec.classList.add("d-none"));
    document.getElementById(target).classList.remove("d-none");
  });
});

renderLibrary();
setupAuthorForm();
window.addEventListener("load", () => {
  setTimeout(() => {
    const splash = document.getElementById("splash");
    if (splash) splash.style.display = "none";
  }, 3500);
});







