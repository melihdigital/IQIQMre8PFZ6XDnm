// State
let currentLang = 'en';
let deck = [];
let isAnimating = false;

// DOM Elements
const gameContainer = document.getElementById('game-container');
const currentCardEl = document.getElementById('current-card');
const taskIdEl = document.getElementById('card-id');
const taskTextEl = document.getElementById('task-text');
const penaltyTextEl = document.getElementById('penalty-text');
const uiTask = document.getElementById('ui-task');
const uiPenalty = document.getElementById('ui-penalty');
const uiNext = document.getElementById('ui-next');
const langGrid = document.getElementById('lang-grid');

// Modals
const modalOverlay = document.getElementById('modal-overlay');
const modalHowTo = document.getElementById('modal-how-to');
const modalPrint = document.getElementById('modal-print');
const modalLang = document.getElementById('modal-lang');

// Buttons
const btnHowTo = document.getElementById('btn-how-to');
const btnPrint = document.getElementById('btn-print');
const btnLang = document.getElementById('btn-lang');
const closeBtns = document.querySelectorAll('.close-btn');
const themeGrid = document.getElementById('theme-grid');
const doPrintBtn = document.getElementById('do-print');

// Initialize
function init() {
    // Load language from localStorage or default to 'en'
    const savedLang = localStorage.getItem('drinkit_lang');
    const availableLangs = Object.keys(translations);
    currentLang = savedLang && availableLangs.includes(savedLang) ? savedLang : 'en';

    updateLanguage(currentLang);
    shuffleDeck();

    // Render UI that depends on language
    renderThemes();
    renderLanguages();
}

function updateLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('drinkit_lang', lang);

    const t = translations[lang].ui;

    // Update UI Text
    document.title = t.title;
    uiTask.textContent = t.task;
    uiPenalty.textContent = t.penalty;
    uiNext.textContent = t.next;

    // Update Modals
    document.getElementById('modal-title-howto').textContent = t.howToPlay;
    document.getElementById('modal-title-print').textContent = t.print;
    document.getElementById('modal-title-lang').textContent = t.language;
    document.getElementById('print-instruction').textContent = t.printInstruction;
    document.getElementById('howto-content').innerHTML = t.howToPlayText;
    doPrintBtn.textContent = t.printBtn;

    // Re-render themes to update text
    renderThemes();
    renderLanguages();

    // Update Current Card if visible
    const currentCardId = taskIdEl.textContent;
    const card = translations[lang].cards.find(c => c.id == currentCardId);
    if (card) {
        taskTextEl.textContent = card.task;
        penaltyTextEl.textContent = card.penalty;
    } else {
        taskTextEl.textContent = t.start;
        penaltyTextEl.textContent = "";
    }
}

function shuffleDeck() {
    deck = [...translations[currentLang].cards];
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

function drawCard() {
    if (isAnimating) return;
    isAnimating = true;

    currentCardEl.classList.add('card-exit');

    setTimeout(() => {
        if (deck.length === 0) {
            shuffleDeck();
        }

        const card = deck.pop();

        taskIdEl.textContent = card.id;
        taskTextEl.textContent = card.task;
        penaltyTextEl.textContent = card.penalty;

        currentCardEl.classList.remove('card-exit');
        currentCardEl.classList.add('card-enter');

        const hue1 = Math.floor(Math.random() * 360);
        const hue2 = (hue1 + 180) % 360;
        document.body.style.backgroundImage = `
            radial-gradient(circle at 10% 20%, hsla(${hue1}, 70%, 50%, 0.15) 0%, transparent 40%),
            radial-gradient(circle at 90% 80%, hsla(${hue2}, 70%, 50%, 0.15) 0%, transparent 40%)
        `;

        setTimeout(() => {
            currentCardEl.classList.remove('card-enter');
            isAnimating = false;
        }, 500);
    }, 400);
}

// Modal Functions
function openModal(modal) {
    modalOverlay.classList.add('active');
    modal.classList.add('active');
}

function closeModal() {
    modalOverlay.classList.remove('active');
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
}

// Print Logic
function renderThemes() {
    const t = translations[currentLang].ui;
    themeGrid.innerHTML = '';

    Object.entries(t.themes).forEach(([key, name]) => {
        const btn = document.createElement('div');
        btn.className = 'theme-btn';
        btn.textContent = name;
        btn.onclick = () => selectTheme(key, btn);
        if (key === selectedTheme) {
            btn.classList.add('selected');
        }
        themeGrid.appendChild(btn);
    });
}

let selectedTheme = 'classic';

function selectTheme(theme, btn) {
    selectedTheme = theme;
    document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
}

function printCards() {
    const printableArea = document.getElementById('printable-area');
    printableArea.innerHTML = '';
    printableArea.className = `theme-${selectedTheme}`; // Apply theme class to container

    // Get all cards for current language
    const allCards = translations[currentLang].cards;

    allCards.forEach(card => {
        const cardEl = document.createElement('div');
        cardEl.className = 'print-card';
        cardEl.innerHTML = `
            <div class="print-header">
                <span>#${card.id}</span>
                <span>DRINKIT</span>
            </div>
            <div class="print-task">
                <h3>${translations[currentLang].ui.task}</h3>
                <p>${card.task}</p>
            </div>
            <div class="print-penalty">
                <h4>${translations[currentLang].ui.penalty}</h4>
                <p>${card.penalty}</p>
            </div>
        `;
        printableArea.appendChild(cardEl);
    });

    window.print();

    // Cleanup after print
    closeModal();
    setTimeout(() => {
        printableArea.innerHTML = '';
        printableArea.className = '';
    }, 500);
}

// Event Listeners
gameContainer.addEventListener('click', (e) => {
    // Prevent click if modal is open
    if (!modalOverlay.classList.contains('active')) {
        drawCard();
    }
});

btnHowTo.addEventListener('click', () => openModal(modalHowTo));
btnPrint.addEventListener('click', () => openModal(modalPrint));
btnLang.addEventListener('click', () => openModal(modalLang));

closeBtns.forEach(btn => btn.addEventListener('click', closeModal));
modalOverlay.addEventListener('click', closeModal);

doPrintBtn.addEventListener('click', printCards);

function renderLanguages() {
    if (!langGrid) return;
    langGrid.innerHTML = '';

    Object.entries(langNames).forEach(([code, label]) => {
        if (!translations[code]) return;
        const btn = document.createElement('button');
        btn.className = 'lang-btn';
        btn.dataset.lang = code;
        btn.textContent = label;

        if (code === currentLang) {
            btn.classList.add('selected');
        }

        btn.addEventListener('click', () => {
            updateLanguage(code);
            closeModal();
            shuffleDeck(); // Reshuffle with new language
        });

        langGrid.appendChild(btn);
    });
}

// Start
init();

// PWA registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch((err) => {
            console.error('SW registration failed', err);
        });
    });
}
