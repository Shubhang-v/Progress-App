// ==========================
// DOM Elements
// ==========================

const content = document.getElementById("content");
const title = document.getElementById("title");
const backBtn = document.getElementById("backBtn");
const addBtn = document.getElementById("addBtn");

const overlay = document.getElementById("modalOverlay");

const modal = document.getElementById("modal");

const chapterName = document.getElementById("chapterName");

const totalQuestions = document.getElementById("totalQuestions");

const createBtn = document.getElementById("createBtn");

const cancelBtn = document.getElementById("cancelBtn");

// ==========================
// Local Storage
// ==========================

function saveData() {

    localStorage.setItem("jeeProgress", JSON.stringify(data));

}

function loadData() {

    const saved = localStorage.getItem("jeeProgress");

    if (saved) {

        Object.assign(data, JSON.parse(saved));

    }

}
// ==========================
// Navigation
// ==========================

let history = [];
let currentSubject = null;

// ==========================
// Progress Calculation
// ==========================

function getProgress(node) {

    // Chapter
    if (!node.children) {

        if (node.total === 0) return 0;

        return Math.round((node.solved / node.total) * 100);

    }

    let solved = 0;
    let total = 0;

    node.children.forEach(child => {

        if (child.children) {

            // Subject
            child.children.forEach(chapter => {

                solved += chapter.solved;
                total += chapter.total;

            });

        } else {

            // Chapter
            solved += child.solved;
            total += child.total;

        }

    });

    if (total === 0) return 0;

    return Math.round((solved / total) * 100);

}

// ==========================
// Create Card
// ==========================

function createCard(node, onClick) {

    const progress = getProgress(node);

    const card = document.createElement("div");

    card.className = "card";

    card.innerHTML = `
    <h2>${node.name}</h2>

    <div class="percent">
        ${progress}%
    </div>

    <div class="progress-bar">
        <div class="progress"
            style="width:${progress}%"
            data-progress="${progress}">
        </div>
    </div>
`;

    card.onclick = onClick;

    return card;
}

// ==========================
// HOME
// ==========================

function animateScreen(renderFunction, direction = "forward") {

    const exitClass =
        direction === "forward"
        ? "forward-exit"
        : "back-exit";

    const enterClass =
        direction === "forward"
        ? "forward-enter"
        : "back-enter";

    content.classList.add(exitClass);

    setTimeout(() => {

        content.classList.remove(exitClass);

        renderFunction();

        content.classList.add(enterClass);

        content.addEventListener("animationend", () => {

            content.classList.remove(enterClass);

        }, { once:true });

    }, 180);

}

function renderHome() {

    title.textContent = "JEE Progress";

    addBtn.style.display = "none";

    content.innerHTML = "";

    const testCard = createCard(data, () => {

        history.push(renderHome);

        animateScreen(renderSubjects);

    });

    content.appendChild(testCard);

    requestAnimationFrame(() => {

    const bar = card.querySelector(".progress");

    const percent = getProgress(chapter);

    bar.style.width = percent + "%";

});
updateBackButton();
}

// ==========================
// SUBJECTS
// ==========================

function renderSubjects() {

    title.textContent = data.name;

    addBtn.style.display = "none";

    content.innerHTML = "";

    data.children.forEach(subject => {

        const card = createCard(subject, () => {

            history.push(renderSubjects);

           animateScreen(() => renderSubject(subject));

        });

        content.appendChild(card);

    });
updateBackButton();
}

// ==========================
// CHAPTERS
// ==========================

function renderSubject(subject) {

    currentSubject = subject;

    title.textContent = subject.name;

    addBtn.style.display = "block";

    content.innerHTML = "";

    if (!subject || !subject.children) return;

    if (subject.children.length === 0) {

        content.innerHTML = `
            <div class="card">
                <h2>No chapters yet</h2>
                <p>Press + to add one</p>
            </div>
        `;

        return;
    }

    subject.children.forEach((chapter) => {

        const progress = getProgress(chapter) || 0;

        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <h2>${chapter.name}</h2>

            <div class="progress-text">
    <span class="solved">${chapter.solved}</span>
    /
    <span>${chapter.total}</span>
    Questions
</div>

            <div class="progress-bar">
                <div class="progress"
                    style="width:${progress}%">
                </div>
            </div>

            <div class="chapter-controls">
                <button class="minus-btn">−</button>
                <button class="plus-btn">+</button>
            </div>
        `;
        const solvedEl = card.querySelector(".solved");
        const plusBtn = card.querySelector(".plus-btn");
        const minusBtn = card.querySelector(".minus-btn");

 plusBtn.onclick = (e) => {

    e.stopPropagation();

    if (chapter.solved < chapter.total) {

        const oldValue = chapter.solved;
        chapter.solved++;
        saveData();
        const rect = card.getBoundingClientRect();

        showPopup("+1",
            rect.left + rect.width / 2,
            rect.top + 20,
            "#22c55e"
        );

        animateNumber(solvedEl, oldValue, chapter.solved);

        setTimeout(() => {
    renderSubject(currentSubject);
}, 200);
    }

};

    minusBtn.onclick = (e) => {

    e.stopPropagation();

    if (chapter.solved > 0) {

        const oldValue = chapter.solved;
        chapter.solved--;
        saveData();
        const rect = card.getBoundingClientRect();

        showPopup("-1",
            rect.left + rect.width / 2,
            rect.top + 20,
            "#ef4444"
        );

        animateNumber(solvedEl, oldValue, chapter.solved);

       setTimeout(() => {
    renderSubject(currentSubject);
}, 200);
    }

};

        content.appendChild(card);

    });
    updateBackButton();
}

// ==========================
// BACK BUTTON
// ==========================

backBtn.onclick = () => {

    if(history.length===0) return;

    const previous = history.pop();

    animateScreen(previous,"back");

};

// ==========================
// Disable + for now
// ==========================

addBtn.onclick = () => {

    if (!currentSubject)
        return;

    chapterName.value = "";
    totalQuestions.value = "";

    overlay.classList.remove("hidden");

    chapterName.focus();

};

function closeModal(){
overlay.classList.add("hidden");

chapterName.value = "";
totalQuestions.value = "";

}

cancelBtn.onclick = closeModal;

overlay.onclick = (e)=>{

    if(e.target===overlay){

        closeModal();

    }

};

document.addEventListener("keydown",(e)=>{

    if(e.key==="Escape"){

        closeModal();

    }

});

document.addEventListener("keydown",(e)=>{

    if(e.key==="Enter" && !overlay.classList.contains("hidden")){

        createBtn.click();

    }

});

document.addEventListener("mousemove", (e) => {

    document.querySelectorAll(".card").forEach(card => {

        const rect = card.getBoundingClientRect();

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty("--x", `${x}px`);
        card.style.setProperty("--y", `${y}px`);

    });

});

// ==========================
// ==========================
// CREATE CHAPTER
// ==========================

createBtn.onclick = () => {

    const name = chapterName.value.trim();
    const total = Number(totalQuestions.value);

    if (name === "") {

        alert("Please enter a chapter name.");
        chapterName.focus();
        return;

    }

    if (total <= 0) {

        alert("Please enter a valid number of questions.");
        totalQuestions.focus();
        return;

    }

    currentSubject.children.push({

        name: name,
        solved: 0,
        total: total

    });
saveData();
    closeModal();

    renderSubject(currentSubject);

};
loadData();
renderHome();

function showPopup(text, x, y, color) {

    const el = document.createElement("div");

    el.textContent = text;

    el.style.position = "fixed";
    el.style.left = x + "px";
    el.style.top = y + "px";

    el.style.fontSize = "18px";
    el.style.fontWeight = "700";
    el.style.color = color;

    el.style.pointerEvents = "none";
    el.style.zIndex = "99999";

    el.style.opacity = "1";
    el.style.transform = "translateY(0px) scale(1)";

    el.style.transition = "transform 0.6s ease, opacity 0.6s ease";

    document.body.appendChild(el);

    // FORCE reflow (IMPORTANT FIX)
    void el.offsetHeight;

    requestAnimationFrame(() => {

        el.style.transform = "translateY(-40px) scale(1.2)";
        el.style.opacity = "0";

    });

    setTimeout(() => {
        el.remove();
    }, 650);
}

document.addEventListener("keydown", (e) => {

    if (e.code !== "Space") return;

    if (!currentSubject) return;

    if (!overlay.classList.contains("hidden")) return;

    const activeChapterCards = document.querySelectorAll(".chapter-controls");

    if (activeChapterCards.length === 0) return;

    e.preventDefault();

    // pick first visible chapter for now
    const firstChapter = currentSubject.children?.[0];

    if (!firstChapter) return;

    if (firstChapter.solved < firstChapter.total) {

        firstChapter.solved++;

        renderSubject(currentSubject);

    }

});

function updateProgressUI() {

    const cards = document.querySelectorAll(".card");

    currentSubject.children.forEach((chapter, index) => {

        const card = cards[index];

        if (!card) return;

        const progressBar = card.querySelector(".progress");

        const percent = getProgress(chapter);

        if (progressBar) {
            progressBar.style.width = percent + "%";
        }

        const text = card.querySelector(".percent");

        if (text) {
            text.textContent = `${chapter.solved} / ${chapter.total} Questions`;
        }

    });

}

function animateNumber(el, start, end, duration = 300) {

    const startTime = performance.now();

    function update(now) {

        const progress = Math.min((now - startTime) / duration, 1);

        const value = Math.floor(start + (end - start) * progress);

        el.textContent = value;

        if (progress < 1) {
            requestAnimationFrame(update);
        }

    }

    requestAnimationFrame(update);
}

function updateBackButton(){

    if(history.length===0){

        backBtn.style.opacity="0";
        backBtn.style.pointerEvents="none";
        backBtn.style.transform="scale(.85)";

    }else{

        backBtn.style.opacity="1";
        backBtn.style.pointerEvents="auto";
        backBtn.style.transform="scale(1)";

    }

}