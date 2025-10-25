// storage.js
export function getCapsules() {
  return JSON.parse(localStorage.getItem("pc_capsules_index")) || [];
}

export function saveCapsules(data) {
  localStorage.setItem("pc_capsules_index", JSON.stringify(data));
}


export function initSampleData() {
  if (!localStorage.getItem("pc_capsules_index")) {
    const sample = [
      {
        id: "c1",
        title: "Computer Science Basics",
        subject: "Data Algorithms",
        level: "Beginner",
        updatedAt: new Date().toISOString()
      },
      {
        id: "c2",
        title: "Advanced Computing",
        subject: "Operating Concepts",
        level: "Advance",
        updatedAt: new Date().toISOString()
      }
    ];
    saveCapsules(sample);
  }
}