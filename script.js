// ===== game data / DOM refs =====
const games = document.querySelectorAll('.game');
const catList = document.getElementById('cats');
const history = document.getElementById('history');
const noResults = document.getElementById('no-results');
const shownHead = document.getElementById('shown-head');

let activeCat = 'all';
let query = '';

// ===== fullscreen (maximize button) =====
const maximizeBtn = document.querySelector('.btn.maximize');

maximizeBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
    } else {
        document.exitFullscreen();
    }
});

document.addEventListener('fullscreenchange', () => {
    document.body.classList.toggle('fullscreen', !!document.fullscreenElement);
    // re-measure the cursor after the layout changed
    setTimeout(update, 50);
});

// ===== block cursor with hidden mirror (same technique as main-page) =====
const ta = document.getElementById('console');
const block = document.getElementById('block-cursor');

const mirror = document.createElement('span');
mirror.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;top:-9999px;';
document.body.appendChild(mirror);

function update() {
    const cs = getComputedStyle(ta);
    mirror.style.fontFamily = cs.fontFamily;
    mirror.style.fontSize = cs.fontSize;
    mirror.style.fontWeight = cs.fontWeight;
    mirror.style.letterSpacing = cs.letterSpacing;
    mirror.textContent = ta.value.slice(0, ta.selectionStart);
    block.style.left = (ta.offsetLeft + mirror.offsetWidth - ta.scrollLeft) + 'px';
    query = ta.value.toLowerCase().trim();
    filter();
}

function onKey(e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();

    const command = ta.value.trim();

    if (command === 'clear') {
        history.querySelectorAll('p').forEach(p => p.remove());
        const empty = document.createElement('p');
        empty.className = 'empty';
        empty.textContent = 'no commands executed';
        history.appendChild(empty);
        ta.value = '';
        update();
        return;
    }

    if (command) {
        execute(command);
    }

    ta.value = '';
    update();
}

document.getElementById("dc").addEventListener("click", () => {
    window.open("https://discord.gg/Y7fUP7DDMe", "_blank")
});

['input', 'click', 'keyup', 'focus', 'select'].forEach(ev => ta.addEventListener(ev, update));
ta.addEventListener('keydown', onKey);
window.addEventListener('resize', update);

// ===== categories =====
catList.querySelectorAll('.cat').forEach((el) => {
    el.addEventListener('click', () => {
        catList.querySelectorAll('.cat').forEach((c) => c.classList.remove('active'));
        el.classList.add('active');
        activeCat = el.dataset.cat;
        execute(`cd ${activeCat}`);
        filter();
    });
});

// ===== filtering =====
function filter() {
    let shown = 0;
    games.forEach((game) => {
        const nameOk = game.querySelector('h3').textContent.toLowerCase().includes(query);
        const catOk = activeCat === 'all' || game.dataset.cat === activeCat;
        const show = nameOk && catOk;
        game.classList.toggle('hidden', !show);
        if (show) shown++;
    });
        document.getElementById('shown').textContent = shown;
        shownHead.textContent = shown;
        noResults.classList.toggle('hidden', shown > 0);
}

// ===== opening games + echoing into history =====
function execute(command) {
    history.querySelector('.empty')?.remove();
    const line = document.createElement('p');
    line.className = 'executed';
    line.textContent = `> ${command}`;
    history.prepend(line);
}

games.forEach((game) => {
    game.addEventListener('click', () => {
        execute(`./${game.querySelector('h3').textContent}`);
        const url = game.dataset.url;
        if (url && url !== '#') window.location.href = url;
    });
});

// ===== statusbar: count + uptime =====
document.getElementById('count').textContent = games.length;

const start = Date.now();
function tick() {
    const sec = Math.floor((Date.now() - start) / 1000);
    document.getElementById('uptime').textContent =
    sec < 60 ? sec + 's' : Math.floor(sec / 60) + 'm ' + (sec % 60) + 's';
}
tick();
setInterval(tick, 1000);

// ===== initial state =====
update();
ta.focus();
