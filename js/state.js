// ─────────────────────────────────────────────────────────────
// app state: which wars are loaded, which guild we're focusing on,
// and which tab is showing.
//
// a "war" is the object returned by parseWar() in data.js.
// ─────────────────────────────────────────────────────────────

const appState = {
    wars:           [],     // parsed wars, oldest first
    activeTab:      null,   // a war id, or 'all'
    focusGuildId:   null,   // the guildId we follow across wars (null when it can't be determined)
    focusIsUserPick: false, // true once the user chose the focus guild from the dropdown (vs. our best guess)
};

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
}

// ── loading ──────────────────────────────────────────────────

function readFileAsText(file) {
    return new Promise((resolve, reject) => {
        const reader    = new FileReader();
        reader.onload   = () => resolve(reader.result);
        reader.onerror  = () => reject(reader.error);
        reader.readAsText(file);
    });
}

// reads and parses every file. one bad file doesn't stop the others.
// onProgress(done, total) is called after each file; we also yield to the browser so the page can repaint.
async function loadWarFiles(files, onProgress = null) {
    const wars      = [];
    const problems  = [];

    for (let i = 0; i < files.length; i++) {
        try {
            wars.push(parseWar(JSON.parse(await readFileAsText(files[i])), files[i].name));
        } catch (err) {
            problems.push(`${files[i].name}: ${err.message}`);
        }

        if (onProgress) {
            onProgress(i + 1, files.length);
            await new Promise(resolve => setTimeout(resolve, 0));
        }
    }

    return { wars, problems };
}

// combines incoming wars with existing ones, matched by war id.
// if both have the same war, the one with more activity logs wins (e.g. a later export of a war that was
// still running); on a tie the existing one is kept, so manual guild swaps on it aren't lost.
function mergeWars(existing, incoming) {
    const byId = new Map(existing.map(w => [w.id, w]));
    let added = 0, updated = 0, skipped = 0;

    incoming.forEach(war => {
        const have = byId.get(war.id);
        if (!have) {
            byId.set(war.id, war);
            added++;
        } else if (war.activityLogs.length > have.activityLogs.length) {
            byId.set(war.id, war);
            updated++;
        } else {
            skipped++;
        }
    });

    return { wars: [...byId.values()], added, updated, skipped };
}

// makes these the loaded wars and shows the right tab.
// keepView = true is for "add more files": stay where the user is and keep the guild they were following.
function setWars(wars, { keepView = false } = {}) {
    // oldest first; wars without a start time go last.
    const sorted = [...wars].sort((a, b) => (a.startTime ?? Infinity) - (b.startTime ?? Infinity));
    const prev   = { tab: appState.activeTab, focus: appState.focusGuildId, count: appState.wars.length };

    appState.wars = sorted;

    // adding files keeps the guild the user explicitly picked. our own guess is re-made, since the new
    // files may make it clearer (e.g. two files can't tell which guild matters; five usually can).
    const pickedGuildStillThere = keepView && appState.focusIsUserPick && prev.focus !== null
        && sorted.some(w => teamIndexOf(w, prev.focus) !== null);
    if (!pickedGuildStillThere) appState.focusIsUserPick = false;
    appState.focusGuildId = pickedGuildStillThere ? prev.focus : detectFocusGuild(sorted).focusGuildId;

    renderWarTabs();

    // adding to a multi-war view: stay on the same tab if it still exists
    const sameTabStillExists = keepView && prev.count >= 2 && (
        prev.tab === 'all' ? appState.focusGuildId !== null : sorted.some(w => w.id === prev.tab)
    );

    if (sameTabStillExists) {
        switchTab(prev.tab);
    } else if (sorted.length === 1 || appState.focusGuildId === null) {
        switchTab(sorted[0].id);
    } else {
        switchTab('all');       // several wars and a known focus guild: start on the cross-war view
    }
}

// ── focus guild ──────────────────────────────────────────────

// how many of the loaded wars each guildId appears in, plus its most recent name.
function getGuildAppearances(wars = appState.wars) {
    const guilds = new Map();   // guildId -> { guildId, count, name }

    wars.forEach(war => {       // wars are oldest first, so later names overwrite earlier ones
        new Set(war.guilds.map(g => g.guildId)).forEach(guildId => {
            const g     = war.guilds.find(x => x.guildId === guildId);
            const entry = guilds.get(guildId) ?? { guildId, count: 0, name: g.name };
            entry.count++;
            entry.name = g.name;
            guilds.set(guildId, entry);
        });
    });

    return [...guilds.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

// the guild that shows up in every file. if several do (e.g. the same two guilds fought in every
// file) we can't tell which one the user cares about: we pick one, and the selector lets them change it.
// if none is in every file, we fall back to the guild that's in the most files (needs at least 2).
function detectFocusGuild(wars) {
    if (wars.length < 2) return { focusGuildId: null, ambiguous: false };

    const appearances = getGuildAppearances(wars);
    const inAll       = appearances.filter(g => g.count === wars.length);
    const pool        = inAll.length > 0 ? inAll : appearances.filter(g => g.count === appearances[0].count && g.count >= 2);

    return {
        focusGuildId:   pool[0]?.guildId ?? null,
        ambiguous:      pool.length > 1,
        inAllFiles:     inAll.length > 0,
    };
}

function getGuildName(guildId) {
    return getGuildAppearances().find(g => g.guildId === guildId)?.name ?? 'Unknown Guild';
}

// ── tabs ─────────────────────────────────────────────────────

function warTabLabel(war) {
    const focusIdx = teamIndexOf(war, appState.focusGuildId);
    const label    = war.seasonKey ?? war.fileName ?? 'War';
    if (focusIdx === null) return `${label}`;
    const opponent = war.guilds.find(g => g.teamIndex !== focusIdx);
    return `${label} · ${opponent.name}`;
}

function renderWarTabs() {
    const bar = document.getElementById('warTabsBar');
    if (!bar) return;

    if (appState.wars.length < 2) {
        bar.style.display = 'none';
        bar.innerHTML = '';
        return;
    }

    const detection  = detectFocusGuild(appState.wars);
    const guilds     = getGuildAppearances();
    const hasFocus   = appState.focusGuildId !== null;

    const options = guilds.map(g => `
        <option value="${escapeHTML(g.guildId)}" ${g.guildId === appState.focusGuildId ? 'selected' : ''}>
            ${escapeHTML(g.name)} (${g.count} of ${appState.wars.length} wars)
        </option>`).join('');

    let note = '';
    if (!hasFocus) {
        note = 'No guild appears in more than one of these files, so there is nothing to compare across wars.';
    } else if (detection.ambiguous && appState.focusGuildId === detection.focusGuildId) {
        note = 'More than one guild appears in every file. Pick the one to follow.';
    } else if (!detection.inAllFiles) {
        note = 'No guild is in every file. Showing the guild that appears in the most.';
    }

    bar.style.display = 'block';
    bar.innerHTML = `
        <div class="war-tabs-focus">
            <label for="focusGuildSelect">Focus guild:</label>
            <select id="focusGuildSelect" ${hasFocus ? '' : 'disabled'}>${options}</select>
            ${note ? `<span class="war-tabs-note">${escapeHTML(note)}</span>` : ''}
        </div>
        <div class="war-tabs-row">
            ${hasFocus ? `<button class="war-tab" data-tab="all">📊 All Wars</button>` : ''}
            ${appState.wars.map(w => `
                <button class="war-tab" data-tab="${escapeHTML(w.id)}" title="${escapeHTML(w.fileName ?? '')}">
                    ${escapeHTML(warTabLabel(w))}
                </button>`).join('')}
        </div>
    `;

    bar.querySelectorAll('.war-tab').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === appState.activeTab));
}

function switchTab(tab) {
    appState.activeTab = tab;

    document.querySelectorAll('#warTabsBar .war-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    if (tab === 'all') {
        showAllWars();
    } else {
        const war = appState.wars.find(w => w.id === tab);
        if (war) activateWar(war);
    }
}

// ── showing a war ────────────────────────────────────────────

// makes one war the "current" one: points the view bindings (declared in main.js) at its data and
// redraws the per-war views. ui.js / stats.js / warmap.js still read those bindings.
function activateWar(war) {
    currentWar          = war;
    playerData          = war.playerData;
    battleData          = war.battleData;
    activityLogs        = war.activityLogs;
    currentSeasonKey    = war.seasonKey;

    document.getElementById('guild1Name').textContent = war.guilds[0].name;
    document.getElementById('guild2Name').textContent = war.guilds[1].name;

    // the war map follows the war's season
    if (typeof wmResolveSeason === 'function') {
        wmResolveSeason();
        wmLayout = [...WM_TILE_ORDER];
        wmUpdateContextLabel();
        wmRender();
    }

    document.getElementById('allWarsSection').style.display = 'none';
    document.getElementById('warMapPanel').style.display    = '';
    document.getElementById('content').style.display        = 'block';

    renderPlayers();
    renderStats();
}

function showAllWars() {
    document.getElementById('content').style.display        = 'none';
    document.getElementById('statsSection').style.display   = 'none';
    document.getElementById('warMapPanel').style.display    = 'none';
    document.getElementById('allWarsSection').style.display = 'block';

    renderAllWars();
}