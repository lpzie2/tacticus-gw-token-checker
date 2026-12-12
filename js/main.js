// view bindings: these always point at the war whose tab is showing (see activateWar in state.js).
// ui.js / stats.js / warmap.js read them. the loaded wars themselves live in appState.wars.
let currentWar          = null;     // the parsed war object behind the bindings below
let playerData          = {};
let battleData          = {};
let activityLogs        = null;
let currentSeasonKey    = null;
let calibrateMode       = false;

// to do sorting.
const guildSortState = {
    1: { key: 'tokensRemaining', dir: 'desc' },
    2: { key: 'tokensRemaining', dir: 'desc' },
};

function setSortAndRender(guild, key) {
    const state = guildSortState[guild];
    if (state.key === key) {
        state.dir = state.dir === 'desc' ? 'asc' : 'desc';
    } else {
        state.key = key;
        state.dir = 'desc';
    }
    renderPlayers();
}

// file uploading. three ways in:
//   "Analyze"    replaces whatever is loaded with the picked files
//   "Add Files"  adds the picked files to the loaded wars
//   "Add Folder" adds every .json file in a folder (subfolders included)
function setFileStatus(text) {
    document.getElementById('fileName').textContent = text;
}

async function handleFiles(fileList, { add = false } = {}) {
    const picked    = Array.from(fileList);     // copy now: the input's list is emptied after we're done
    if (picked.length === 0) return;

    // a folder pick returns every file in it, so keep only the .json ones
    const files     = picked.filter(f => /\.json$/i.test(f.name));
    const nonJson   = picked.length - files.length;
    if (files.length === 0) {
        alert('No .json files found in that selection.');
        return;
    }

    const previousStatus = document.getElementById('fileName').textContent;
    const { wars, problems } = await loadWarFiles(files, (done, total) => setFileStatus(`Reading ${done} / ${total}…`));

    if (problems.length > 0) {
        const shown = problems.slice(0, 5).join('\n');
        alert('Could not read:\n' + shown + (problems.length > 5 ? `\n…and ${problems.length - 5} more` : ''));
    }

    if (wars.length === 0) {            // nothing usable: leave everything as it was
        setFileStatus(previousStatus);
        return;
    }

    try {
        const merged = mergeWars(add ? appState.wars : [], wars);
        setWars(merged.wars, { keepView: add });

        if (!add && files.length === 1 && wars.length === 1) {
            setFileStatus(files[0].name);
        } else {
            const notes = [];
            if (add)                notes.push(`+${merged.added} new`);
            if (merged.updated > 0) notes.push(`${merged.updated} updated`);
            if (merged.skipped > 0) notes.push(`${merged.skipped} already loaded`);
            if (nonJson > 0)        notes.push(`${nonJson} non-JSON skipped`);
            if (problems.length)    notes.push(`${problems.length} unreadable`);
            const count = appState.wars.length;
            setFileStatus(`${count} war${count === 1 ? '' : 's'} loaded` + (notes.length ? ` (${notes.join(', ')})` : ''));
        }
    } catch (error) {
        setFileStatus(previousStatus);
        alert('Error processing the file(s): ' + error.message);
        console.error(error);
    }
}

[['jsonFile', false], ['jsonFileAdd', true], ['jsonFolder', true]].forEach(([id, add]) => {
    document.getElementById(id).addEventListener('change', async function(e) {
        await handleFiles(e.target.files, { add });
        e.target.value = '';            // lets the same file(s) be picked again
    });
});

// folder picking isn't available in every browser (notably most mobile ones)
if (!('webkitdirectory' in document.createElement('input'))) {
    document.getElementById('addFolderLabel').style.display = 'none';
}

// tabs + focus guild selector
document.getElementById('warTabsBar').addEventListener('click', function(e) {
    const btn = e.target.closest('.war-tab');
    if (btn) switchTab(btn.dataset.tab);
});

document.getElementById('warTabsBar').addEventListener('change', function(e) {
    if (e.target.id !== 'focusGuildSelect') return;
    appState.focusGuildId   = e.target.value;
    appState.focusIsUserPick = true;
    renderWarTabs();
    switchTab(appState.activeTab);
});

// help overlay functionality
document.getElementById('helpButton').addEventListener('click', function() {
    document.getElementById('helpOverlay').classList.add('active');
});

document.getElementById('closeHelp').addEventListener('click', function() {
    const overlay = document.getElementById('helpOverlay');
    const content = overlay.querySelector('.help-content');
    const image = overlay.querySelector('.help-image');
    
    overlay.classList.remove('active');
    overlay.classList.remove('zoomed');
    content.classList.remove('zoomed');
    image.classList.remove('zoomed');
});

// click image to zoom in/out
document.querySelector('.help-image').addEventListener('click', function(e) {
    e.stopPropagation();
    const overlay = document.getElementById('helpOverlay');
    const content = document.querySelector('.help-content');
    this.classList.toggle('zoomed');
    content.classList.toggle('zoomed');
    overlay.classList.toggle('zoomed');
});

// close overlay when clicking outside the content (but not when zoomed)
document.getElementById('helpOverlay').addEventListener('click', function(e) {
    const image = this.querySelector('.help-image');
    if (e.target === this && !image.classList.contains('zoomed')) {
        this.classList.remove('active');
    }
});

// close w/ ESC key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const overlay = document.getElementById('helpOverlay');
        const content = overlay.querySelector('.help-content');
        const image = overlay.querySelector('.help-image');
        
        if (image.classList.contains('zoomed')) {
            // if zoomed, unzoom.
            image.classList.remove('zoomed');
            content.classList.remove('zoomed');
            overlay.classList.remove('zoomed');
        } else {
            // else, close overlay
            overlay.classList.remove('active');
        }
    }
});

// legends listeners
document.getElementById('legendButton').addEventListener('click', function() {
    document.getElementById('legendOverlay').classList.add('active');
    document.getElementById('legendContent').innerHTML = buildLegendHTML();
});

document.getElementById('closeLegend').addEventListener('click', function() {
    document.getElementById('legendOverlay').classList.remove('active');
});

document.getElementById('legendOverlay').addEventListener('click', function(e) {
    if (e.target === this) this.classList.remove('active');
});

// synergies listeners
document.getElementById('synergyButton').addEventListener('click', function() {
    document.getElementById('synergyOverlay').classList.add('active');
    document.getElementById('synergyContent').innerHTML = buildSynergyListHTML();
});

document.getElementById('closeSynergy').addEventListener('click', function() {
    document.getElementById('synergyOverlay').classList.remove('active');
});

document.getElementById('synergyOverlay').addEventListener('click', function(e) {
    if (e.target === this) this.classList.remove('active');
});

// ranking overlay listeners
document.getElementById('closeRanking').addEventListener('click', function() {
    document.getElementById('rankingOverlay').classList.remove('active');
});

document.getElementById('rankingOverlay').addEventListener('click', function(e) {
    if (e.target === this) this.classList.remove('active');
});

// failed hits overlay listeners
document.getElementById('closeFailedHits').addEventListener('click', function() {
    document.getElementById('failedHitsOverlay').classList.remove('active');
});
document.getElementById('failedHitsOverlay').addEventListener('click', function(e) {
    if (e.target === this) this.classList.remove('active');
});

// top battles overlay listeners
document.getElementById('closeTopBattles').addEventListener('click', function() {
    document.getElementById('topBattlesOverlay').classList.remove('active');
});
document.getElementById('topBattlesOverlay').addEventListener('click', function(e) {
    if (e.target === this) this.classList.remove('active');
});

// all pips overlay listeners
document.getElementById('closeAllPips').addEventListener('click', function() {
    document.getElementById('allPipsOverlay').classList.remove('active');
});
document.getElementById('allPipsOverlay').addEventListener('click', function(e) {
    if (e.target === this) this.classList.remove('active');
});

// season pips overlay listeners
document.getElementById('closeSeasonPips').addEventListener('click', function() {
    document.getElementById('seasonPipsOverlay').classList.remove('active');
});
document.getElementById('seasonPipsOverlay').addEventListener('click', function(e) {
    if (e.target === this) this.classList.remove('active');
});

// map overlay listeners
document.getElementById('closeMap').addEventListener('click', function() {
    document.getElementById('mapOverlay').classList.remove('active');
});

document.getElementById('mapOverlay').addEventListener('click', function(e) {
    if (e.target === this) this.classList.remove('active');
});

// calibration fn to get icon coords.
document.getElementById('mapCalibrateBtn').addEventListener('click', function() {
    calibrateMode = !calibrateMode;
    this.style.background   = calibrateMode ? '#5a8a5a' : '#3a3a4e';
    this.textContent        = calibrateMode ? '📍 Calibrating...' : '📍 Calibrate';
    document.getElementById('mapCalibrateOutput').textContent = '';
    document.getElementById('mapImageContainer').style.cursor = calibrateMode ? 'crosshair' : 'default';
    document.getElementById('mapSpawnIcons').style.pointerEvents = calibrateMode ? 'none' : 'auto';
});

// runs the demo.
document.getElementById('demoButton').addEventListener('click', function() {
    document.getElementById('fileName').textContent = 'Demo File';

    try {
        setWars([parseWar(demoBattle, 'Demo File')]);
    } catch (error) {
        alert('Error parsing JSON data: ' + error.message);
    }
});

// pip hover gives performance info
document.addEventListener('DOMContentLoaded', () => {
    const tooltip = document.createElement('div');
    tooltip.className = 'pip-tooltip';
    document.body.appendChild(tooltip);

    function positionTooltip(e) {
        tooltip.style.left = `${e.clientX + 10}px`;
        tooltip.style.top  = `${e.clientY - 30}px`;
    }

    function showTooltip(e, pip) {
        tooltip.textContent = pip.dataset.value === 'unused' ? 'Unused token' : pip.dataset.value;
        tooltip.style.display = 'block';
        positionTooltip(e);
    }

    function hideTooltip() {
        tooltip.style.display = 'none';
    }

    document.addEventListener('mouseover', (e) => {
        const pip = e.target.closest('.perf-pip');
        if (pip) showTooltip(e, pip);
    });

    document.addEventListener('mousemove', (e) => {
        if (tooltip.style.display === 'block') positionTooltip(e);
    });

    document.addEventListener('mouseout', (e) => {
        if (e.target.closest('.perf-pip')) hideTooltip();
    });
});