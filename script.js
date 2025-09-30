// util
const $ = (sel) => document.querySelector(sel);

// persistent-ish name (for zero benefit)
const savedName = localStorage.getItem('rockName') || '';
$('#name').value = savedName;

// metrics that either don't move or move pointlessly
const bars = {
    mood: $('#mood'),
    hunger: $('#hunger'),
    obed: $('#obed')
};

// set bars to arbitrary but confident values
bars.mood.style.width = '0%'; // rock.
bars.hunger.style.width = '0%'; // rock.
bars.obed.style.width = '100%'; // rock obeys gravity only.

// log helpers
const log = $('#log');
const state = { entries: [], replies: 0, start: Date.now(), achs: 0 };

// --- Timestamp helpers ---
function getLocalTimestamp() {
    const now = new Date();
    const offset = -now.getTimezoneOffset(); // minutes
    const sign = offset >= 0 ? "+" : "-";
    const pad = n => String(Math.floor(Math.abs(n))).padStart(2, "0");
    const tz = sign + pad(offset / 60) + ":" + pad(offset % 60);
    return now.toISOString().replace("Z", tz);
}

function addEntry(text, type = '') {
    const timestamp = getLocalTimestamp();
    const node = document.createElement('div');
    node.className = `entry ${type}`.trim();
    node.textContent = `${text}`;
    log.prepend(node); // latest first for dramatic nothingness
    state.entries.push({ t: timestamp, text, type });
}

function celebrateNothing() {
    // confetti that celebrates your non-achievement
    const box = $('#confetti');
    for (let i = 0; i < 24; i++) {
        const p = document.createElement('div');
        p.className = 'piece';
        p.style.left = Math.random() * 100 + 'vw';
        p.style.background = `hsl(${Math.random() * 360}, 85%, 70%)`;
        p.style.animationDelay = (Math.random() * 0.5) + 's';
        box.appendChild(p);
        setTimeout(() => p.remove(), 2200);
    }
}

function saveName() {
    const input = $('#name');
    const button = $('#saveName');
    const name = input.value.trim();

    if (name) {
        // Save to localStorage
        localStorage.setItem('rockName', name);
        localStorage.setItem('feildApp', "adopted");

        // Hide input + button
        input.style.display = "none";
        button.style.display = "none";

        // Show name above the rock
        showRockName(name);

        // Game log & effects
        addEntry(`You named the rock “${name}”. It remained unmoved.`, 'ok');
        celebrateNothing();
        maybeAchievement('Name a rock that cannot hear you');
    } else {
        addEntry('You removed the rock\'s name. The rock noticed nothing.', 'ok');
    }
}

// Helper function: Show name above the rock
function showRockName(name) {
    let label = document.getElementById("rockLabel");
    if (!label) {
        label = document.createElement("div");
        label.id = "rockLabel";
        label.style.fontSize = "20px";
        label.style.fontWeight = "bold";
        label.style.textAlign = "center";
        label.style.marginTop = "10px";
        // Insert above rock image
        const rock = document.querySelector(".rock");
        rock.parentNode.insertBefore(label, rock);
    }
    label.textContent = name;
}

// On page load: restore from localStorage
window.addEventListener("DOMContentLoaded", () => {
    const savedName = localStorage.getItem('rockName');
    if (savedName) {
        $('#name').style.display = "none";
        $('#saveName').style.display = "none";
        showRockName(savedName);
    }
});

$('#saveName').addEventListener('click', saveName);

// actions
const actions = {
    btnPet: () => addEntry('You gently pet the rock. It is stoic.'),
    btnFeed: () => addEntry('You offered food. The rock declined by being a rock.'),
    btnTalk: () => { addEntry('You spoke from the heart. The rock offered timeless silence.', 'warn'); state.replies += 0; },
    btnSing: () => addEntry('You sang a ballad. The rock did not clap.'),
    btnThrow: () => addEntry('You attempted to throw it, but it is root-bound by narrative convenience.', 'err'),
    btnNap: () => addEntry('You asked it to nap. It was already decades ahead of you.'),
};

Object.keys(actions).forEach(id => {
    $('#' + id).addEventListener('click', () => {
        actions[id]();
        celebrateNothing();
        maybeAchievement('Do something extremely meaningful to a mineral');
        updateChips();
    });
});

function updateChips() {
    const days = Math.max(1, Math.ceil((Date.now() - state.start) / 86400000));
    $('#days').textContent = days;
    $('#replies').textContent = state.replies;
    $('#achs').textContent = state.achs;
}

function maybeAchievement(desc) {
    state.achs++;
    addEntry(`🏆 Achievement unlocked: ${desc}. Reward: 0`, 'ok');
}

// seed log
addEntry('Tutorial: Click buttons. Expect nothing.');
addEntry('Welcome. Observe peak pet technology: a rock.');
updateChips();

// export log
$('#export').addEventListener('click', () => {
    const lines = state.entries.map(e => `${e.t} — ${e.text}`);
    const blob = new Blob([lines.join('\n') + "\n"], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const n = (localStorage.getItem('rockName') || 'Rock').replace(/[^a-z0-9-_]/gi, '_');
    a.download = `Totally_Useless_${n}_Log.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
    addEntry('You exported the log. Future historians will be baffled.', 'warn');
    celebrateNothing();
});

// whispers
setInterval(() => {
    const facts = [
        'The rock contemplates… nothing.',
        'Wind passes. The rock remains.',
        'Time moves forward at 1 second per second.',
        'You blink. The rock does not.',
        'Update: still a rock.'
    ];
    addEntry(facts[(Math.random() * facts.length) | 0]);
}, 9000);

// Clear everything
document.querySelector('.btn.tooltip[data-tip="Yes... Do it, Rock won\'t care"]')
    .addEventListener('click', () => {
        localStorage.clear();
        log.innerHTML = '';
        state.entries = [];
        state.replies = 0;
        state.achs = 0;
        state.start = Date.now();

        const input = $('#name');
        const button = $('#saveName');
        const label = document.getElementById('rockLabel');
        if (label) label.remove();

        input.style.display = 'block';
        button.style.display = 'inline-block';
        input.value = '';

        $('#days').textContent = '0';
        $('#replies').textContent = '0';
        $('#achs').textContent = '0';

        addEntry('Everything was forgotten. The rock still does not care.', 'warn');
        celebrateNothing();

        setTimeout(() => {
            location.reload();
        }, 1200);
    });