// ─────────────────────────────────────────────────────────────
// "All Wars" tab: the focus guild across the loaded wars.
// reads appState (state.js) and the parsed wars; does not use the per-war view bindings.
// ─────────────────────────────────────────────────────────────

let allWarsSort         = { key: 'perfAvg', dir: 'desc' };
let allWarsSeason       = 'all';    // 'all', a season number as a string ('21'), or 'unknown'
let allWarsEntries      = [];       // [{ war, teamIndex, players: [[userId, player], ...] }] for the selected season, oldest war first
let allWarsSummaries    = [];       // one summary per entry (same order)
let allWarsRows         = [];       // one row per player, aggregated across those wars

const AW_COLORS  = { hit: '#4cec86', cleanup: '#fbbf24', failed: '#e45858', npc: '#23f8ff' };
const AW_RESULTS = {
    win:    { text: 'Win',          icon: '🏆', short: 'W', color: '#4cec86' },
    loss:   { text: 'Loss',         icon: '✖',  short: 'L', color: '#e45858' },
    tie:    { text: 'Tie',          icon: '🤝', short: 'T', color: '#aaaaaa' },
    live:   { text: 'In progress',  icon: '⏳', short: '…', color: '#fbbf24' },
};

// pip size in the multi-war pips overlay, chosen by how many wars are being shown.
// the first row whose maxWars >= the war count wins.
const SEASON_PIP_TIERS = [
    { maxWars:  4,        pipWidth: 7, pipGap: 3, groupGap: 14 },
    { maxWars:  8,        pipWidth: 5, pipGap: 2, groupGap: 14 },   // a 6-war season
    { maxWars: 12,        pipWidth: 4, pipGap: 1, groupGap: 10 },
    { maxWars: 20,        pipWidth: 3, pipGap: 1, groupGap:  8 },
    { maxWars: Infinity,  pipWidth: 2, pipGap: 0, groupGap:  6 },
];

// below this group width the war labels stack on separate lines ("21" / ".5" / "W") instead of one line.
const SEASON_PIP_STACK_LABELS_BELOW = 60;

function getSeasonPipTier(warCount) {
    const tier  = SEASON_PIP_TIERS.find(t => warCount <= t.maxWars) ?? SEASON_PIP_TIERS[SEASON_PIP_TIERS.length - 1];
    const width = 10 * tier.pipWidth + 9 * tier.pipGap;     // one war = 10 pips + 9 gaps
    return { ...tier, groupWidth: width, stackLabels: width < SEASON_PIP_STACK_LABELS_BELOW };
}

// ── seasons ──────────────────────────────────────────────────

function warSeason(war) {
    return war.seasonKey ? war.seasonKey.split('.')[0] : 'unknown';
}

function seasonLabel(season) {
    return season === 'unknown' ? 'Unknown season' : `Season ${season}`;
}

// ── collecting data ──────────────────────────────────────────

// the wars the focus guild took part in (optionally one season only), with that guild's players for each.
function collectFocusWars(focusGuildId, season = 'all') {
    const entries = [];

    appState.wars.forEach(war => {
        if (season !== 'all' && warSeason(war) !== season) return;

        const teamIndex = teamIndexOf(war, focusGuildId);
        if (teamIndex === null) return;

        const players = Object.entries(war.playerData).filter(([, p]) => p.guild === teamIndex);
        entries.push({ war, teamIndex, players });
    });

    return entries;
}

function sumBattles(player, key) {
    return player.battles['0med'][key] + player.battles['1med'][key] + player.battles['2med'][key];
}

// efficiency = successful hits / tokens spent on real (non-npc) lines. null when there's nothing to divide.
function efficiencyPct(hit, cleanup, tokensUsed, npc) {
    const denom = tokensUsed - npc;
    return denom > 0 ? ((hit + cleanup) / denom) * 100 : null;
}

// a war counts as won/lost only once it has ended: higher total score wins obviously.
function warResult(summary) {
    if (!hasWarEnded(summary.war)) return 'live';
    if (summary.totalScore > summary.oppTotalScore) return 'win';
    if (summary.totalScore < summary.oppTotalScore) return 'loss';
    return 'tie';
}

function summarizeFocusWar({ war, teamIndex, players }) {
    const ps  = players.map(([, p]) => p);
    const sum = fn => ps.reduce((total, p) => total + fn(p), 0);

    const hit        = sum(p => sumBattles(p, 'hit'));
    const cleanup    = sum(p => sumBattles(p, 'cleanup'));
    const failed     = sum(p => sumBattles(p, 'failed'));
    const npc        = sum(p => p.defaultLines);
    const used       = sum(p => p.tokensUsed);

    const opponent   = war.guilds.find(g => g.teamIndex !== teamIndex);
    const score      = calculateGuildScore(getZoneProgression(war.activityLogs, teamIndex), war.activityLogs, teamIndex);
    const oppScore   = calculateGuildScore(getZoneProgression(war.activityLogs, opponent.teamIndex), war.activityLogs, opponent.teamIndex);

    const summary = {
        war, opponent,
        players:        ps.length,
        tokensUsed:     used,
        tokensLeft:     sum(p => p.tokensRemaining),
        totalTokens:    getGuildTotalTokens(ps),
        hit, cleanup, failed, npc,
        efficiency:     efficiencyPct(hit, cleanup, used, npc),
        playerScore:    score.playerScore,
        totalScore:     score.totalScore,
        oppTotalScore:  oppScore.totalScore,
        scoreDiff:      score.totalScore - oppScore.totalScore,     // + if the focus guild is ahead, - if behind
    };
    summary.result = warResult(summary);
    return summary;
}

// one row per player, totals across every war in the selection.
function aggregateFocusPlayers(entries) {
    const byUser = new Map();

    entries.forEach((entry, warIdx) => {
        entry.players.forEach(([userId, p]) => {
            const row = byUser.get(userId) ?? {
                userId, name: p.displayName, wars: 0,
                tokensUsed: 0, hit: 0, cleanup: 0, failed: 0, npc: 0, perf: 0,
                perWar: new Array(entries.length).fill(null),
            };

            row.name        = p.displayName;    // wars are oldest first, so the latest name wins
            row.wars++;
            row.tokensUsed += p.tokensUsed;
            row.hit        += sumBattles(p, 'hit');
            row.cleanup    += sumBattles(p, 'cleanup');
            row.failed     += sumBattles(p, 'failed');
            row.npc        += p.defaultLines;
            row.perf       += p.performanceMetric;
            row.perWar[warIdx] = { perf: p.performanceMetric, used: p.tokensUsed, left: p.tokensRemaining };

            byUser.set(userId, row);
        });
    });

    return [...byUser.values()].map(r => ({
        ...r,
        eff:        efficiencyPct(r.hit, r.cleanup, r.tokensUsed, r.npc),
        perfAvg:    r.tokensUsed > 0 ? r.perf / r.tokensUsed : 0,
    }));
}

// ── small formatters ─────────────────────────────────────────

function awNum(value, color) {
    if (!value) return '<span style="color:#666;">·</span>';
    return `<span style="color:${color}; font-weight:bold;">${value}</span>`;
}

function awPct(value) {
    return value === null ? '<span style="color:#666;">-</span>' : `${value.toFixed(1)}%`;
}

// "+12,345" when the focus guild is ahead, "-12,345" when behind, "0" when level.
// coloured like the Result column (a war still running shows the current margin in the "in progress" colour).
function awDiffCell(summary) {
    const d     = summary.scoreDiff;
    const text  = d > 0 ? `+${d.toLocaleString()}` : d < 0 ? `-${Math.abs(d).toLocaleString()}` : '0';
    return `<span style="color:${AW_RESULTS[summary.result].color}; font-weight:bold;">${text}</span>`;
}

function awWarLabel(war) {
    return war.seasonKey ?? war.fileName ?? '?';
}

function awRecordText(summaries) {
    const count = r => summaries.filter(s => s.result === r).length;
    const wins = count('win'), losses = count('loss'), ties = count('tie'), live = count('live');
    return `${wins}-${losses}${ties ? `-${ties}` : ''}${live ? ` (+${live} in progress)` : ''}`;
}

// ── rendering ────────────────────────────────────────────────

function renderAllWars() {
    const section = document.getElementById('allWarsSection');
    clearSynergyScope('all');

    // seasons available for this focus guild; forget a stale selection
    const everyEntry = collectFocusWars(appState.focusGuildId);
    const seasons    = [...new Set(everyEntry.map(e => warSeason(e.war)))]
        .sort((a, b) => a === 'unknown' ? 1 : b === 'unknown' ? -1 : Number(a) - Number(b));
    if (allWarsSeason !== 'all' && !seasons.includes(allWarsSeason)) allWarsSeason = 'all';

    allWarsEntries   = collectFocusWars(appState.focusGuildId, allWarsSeason);
    allWarsSummaries = allWarsEntries.map(summarizeFocusWar);
    allWarsRows      = aggregateFocusPlayers(allWarsEntries);

    const focusName = getGuildName(appState.focusGuildId);
    const skipped   = appState.wars.filter(w => teamIndexOf(w, appState.focusGuildId) === null);
    const allPlayers = allWarsEntries.flatMap(e => e.players.map(([, p]) => p));

    const seasonSelect = seasons.length < 2 ? '' : `
        <select id="awSeasonSelect">
            <option value="all">All loaded wars (${everyEntry.length})</option>
            ${seasons.map(s => `<option value="${s}" ${s === allWarsSeason ? 'selected' : ''}>
                ${seasonLabel(s)} (${everyEntry.filter(e => warSeason(e.war) === s).length})</option>`).join('')}
        </select>`;

    const summaryRows = allWarsSummaries.map(s => {
        const r = AW_RESULTS[s.result];
        return `
        <tr>
            <td>${escapeHTML(awWarLabel(s.war))}</td>
            <td style="text-align:left;">${escapeHTML(s.opponent.name)}</td>
            <td>${s.players}</td>
            <td>${s.tokensUsed} / ${s.totalTokens}</td>
            <td>${awNum(s.hit, AW_COLORS.hit)}</td>
            <td>${awNum(s.cleanup, AW_COLORS.cleanup)}</td>
            <td>${awNum(s.failed, AW_COLORS.failed)}</td>
            <td>${awNum(s.npc, AW_COLORS.npc)}</td>
            <td>${awPct(s.efficiency)}</td>
            <td>${s.playerScore.toLocaleString()}</td>
            <td>${s.totalScore.toLocaleString()}</td>
            <td style="color:#aaa;">${s.oppTotalScore.toLocaleString()}</td>
            <td>${awDiffCell(s)}</td>
            <td style="color:${r.color}; font-weight:bold;">${r.icon} ${r.text}</td>
        </tr>`;
    }).join('');

    section.innerHTML = `
        <div class="stats-section">
            <h2 style="margin-bottom:6px; text-align:center;">🛡️ ${escapeHTML(focusName)}</h2>
            <div style="text-align:center; color:#aaa; font-size:12px; margin-bottom:12px;">
                ${allWarsEntries.length} war${allWarsEntries.length === 1 ? '' : 's'}
                · record <b style="color:#fcfcfc;">${awRecordText(allWarsSummaries)}</b>
                ${skipped.length ? ` · not included (guild not in file): ${skipped.map(w => escapeHTML(awWarLabel(w))).join(', ')}` : ''}
            </div>
            <div class="aw-toolbar">
                ${seasonSelect}
                <button id="awPipsBtn" class="wm-btn">🎯 All Tokens</button>
            </div>

            <h3 class="aw-heading">Wars</h3>
            <div class="aw-scroll">
                <table class="aw-table">
                    <thead><tr>
                        <th>War</th><th style="text-align:left;">Opponent</th><th>Players</th><th>🪙 Used</th>
                        <th>✅</th><th>🧹</th><th>🚫</th><th>🤖</th><th>Eff.</th>
                        <th>Player Score</th><th>Total Score</th><th>Opp. Total</th><th title="Focus guild total minus opponent total">Diff</th><th>Result</th>
                    </tr></thead>
                    <tbody>${summaryRows}</tbody>
                </table>
            </div>

            <h3 class="aw-heading">Players <span class="aw-hint"></span></h3>
            <div class="aw-scroll" id="allWarsPlayers"></div>

            <h3 class="aw-heading">🧩 Synergies</h3>
            <div class="stat-card" style="text-align:left; padding:12px;">
                <div class="team-comp-grid" style="font-size:11px;">
                    <div>
                        <div style="color:#4cec86; font-weight:bold; margin-bottom:8px; text-align:center;">Defense</div>
                        ${formatSynergyComp(allPlayers, 'defense', 'all')}
                    </div>
                    <div>
                        <div style="color:#fbbf24; font-weight:bold; margin-bottom:8px; text-align:center;">Offense</div>
                        ${formatSynergyComp(allPlayers, 'offense', 'all')}
                    </div>
                </div>
            </div>
        </div>
    `;

    renderAllWarsPlayerTable();
}

function renderAllWarsPlayerTable() {
    const container = document.getElementById('allWarsPlayers');
    if (!container) return;

    const { key, dir } = allWarsSort;
    const mul = dir === 'desc' ? -1 : 1;

    const rows = [...allWarsRows].sort((a, b) => {
        if (key === 'name') return mul * a.name.localeCompare(b.name);
        const av = a[key] ?? -Infinity;     // players with no efficiency sink to the bottom
        const bv = b[key] ?? -Infinity;
        return mul * (av - bv) || a.name.localeCompare(b.name);
    });

    const th = (k, label, extra = '') =>
        `<th class="aw-sortable" data-aw-sort="${k}" ${extra}>${label}${key === k ? (dir === 'desc' ? ' ↓' : ' ↑') : ''}</th>`;

    const warHeaders = allWarsEntries.map((e, i) => {
        const r = AW_RESULTS[allWarsSummaries[i].result];
        return `<th title="${escapeHTML(e.war.fileName ?? '')} · ${r.text}">${escapeHTML(awWarLabel(e.war))} <span style="color:${r.color};">${r.short}</span></th>`;
    }).join('');

    const body = rows.map(r => {
        const perWarCells = r.perWar.map(w => {
            if (!w) return '<td style="color:#555;">-</td>';
            const left = w.left > 0 ? ` <span class="aw-left">${w.left}🪙</span>` : '';
            return `<td title="⭐ ${w.perf.toFixed(2)} · ${w.used} token${w.used === 1 ? '' : 's'} used">${Math.round(w.perf)}${left}</td>`;
        }).join('');

        return `
            <tr>
                <td style="text-align:left;">${escapeHTML(r.name)}</td>
                <td>${r.wars}</td>
                <td>${r.tokensUsed}</td>
                <td>${awNum(r.hit, AW_COLORS.hit)}</td>
                <td>${awNum(r.cleanup, AW_COLORS.cleanup)}</td>
                <td>${awNum(r.failed, AW_COLORS.failed)}</td>
                <td>${awNum(r.npc, AW_COLORS.npc)}</td>
                <td>${awPct(r.eff)}</td>
                <td style="color:#f7e013;">${r.perf.toFixed(0)}</td>
                <td style="color:#f7e013;">${r.perfAvg.toFixed(1)}</td>
                ${perWarCells}
            </tr>`;
    }).join('');

    container.innerHTML = `
        <table class="aw-table aw-sticky">
            <thead><tr>
                ${th('name', 'Player', 'style="text-align:left;"')}
                ${th('wars', 'Wars')}${th('tokensUsed', '🪙 Used')}
                ${th('hit', '✅')}${th('cleanup', '🧹')}${th('failed', '🚫')}${th('npc', '🤖')}
                ${th('eff', 'Eff.')}${th('perf', '⭐ Total')}${th('perfAvg', '⭐ / 🪙')}
                ${warHeaders}
            </tr></thead>
            <tbody>${body}</tbody>
        </table>
    `;
}

// ── token pips across the selected wars (e.g. a whole season) ──

function openSeasonPipsOverlay() {
    const entries = allWarsEntries;
    if (entries.length === 0) return;

    const seasons = new Set(entries.map(e => warSeason(e.war)));
    const title   = seasons.size === 1 ? seasonLabel([...seasons][0]) : 'All Loaded Wars';

    // one row per player; one 10-pip group per war (a ghost group if they weren't in that war)
    const players = new Map();
    entries.forEach((entry, i) => entry.players.forEach(([userId, p]) => {
        const row = players.get(userId) ?? { name: p.displayName, perf: 0, perWar: new Array(entries.length).fill(null) };
        row.name = p.displayName;
        row.perf += p.performanceMetric;
        row.perWar[i] = p;
        players.set(userId, row);
    }));
    const rows = [...players.values()].sort((a, b) => b.perf - a.perf);

    const ghostGroup = `<div class="sp-group"><div class="perf-pips">${
        '<div class="perf-pip pip-absent" data-value="not in this war"></div>'.repeat(10)
    }</div></div>`;

    const tier = getSeasonPipTier(entries.length);

    // war label above each column: one line when there's room, stacked ("21" / ".5" / "W") when not
    const headerCells = allWarsSummaries.map(s => {
        const r     = AW_RESULTS[s.result];
        const tip   = `${awWarLabel(s.war)} vs ${s.opponent.name} · ${r.text}`;
        const key   = s.war.seasonKey;
        const resultMark = `<span style="color:${r.color};">${r.short}</span>`;

        if (!tier.stackLabels) {
            return `<div class="sp-group sp-label" title="${escapeHTML(tip)}">${escapeHTML(awWarLabel(s.war))} ${resultMark}</div>`;
        }
        const [season, battle] = key ? key.split('.') : ['?', ''];
        return `<div class="sp-group sp-label sp-stacked" title="${escapeHTML(tip)}">
            <span>${escapeHTML(season)}</span>${battle ? `<span>.${escapeHTML(battle)}</span>` : ''}${resultMark}</div>`;
    }).join('');

    const rowsHTML = rows.map((row, i) => `
        <div class="sp-row" style="background:${i % 2 === 0 ? '#2a2a3e' : '#3a3a4e'};">
            <span class="sp-name" title="${escapeHTML(row.name)}">${escapeHTML(row.name)}</span>
            ${row.perWar.map(p => p
                ? `<div class="sp-group">${renderPerformancePips(p.rawPerformancePerBattle, p.performancePerBattle)}</div>`
                : ghostGroup).join('')}
            <span class="sp-total">⭐ ${row.perf.toFixed(0)}</span>
        </div>`).join('');

    // totals across the selection
    const sum   = key => allWarsSummaries.reduce((t, s) => t + s[key], 0);
    const eff   = efficiencyPct(sum('hit'), sum('cleanup'), sum('tokensUsed'), sum('npc'));

    document.getElementById('seasonPipsContent').innerHTML = `
        <div class="sp-toolbar"><button id="spCaptureBtn" class="wm-btn">📸 Save Image</button></div>
        <div id="seasonPipsCapture">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:8px 20px; margin-bottom:16px; padding-right:40px;">
            <div>
                <div class="sp-title" style="font-size:1.1em; font-weight:bold;">${escapeHTML(getGuildName(appState.focusGuildId))} - ${title} - All Tokens</div>
                <div style="font-size:12px; color:#aaa; margin-top:2px;">
                    ${entries.length} war${entries.length === 1 ? '' : 's'} · record ${awRecordText(allWarsSummaries)} · sorted by total ⭐ Performance
                </div>
            </div>
            <div style="text-align:right; font-size:12px; line-height:1.6; white-space:nowrap;">
                <div>🪙 Remaining: <b>${sum('tokensLeft')} (out of ${sum('totalTokens')})</b></div>
                <div>🪙 Efficiency: <b>${eff === null ? '-' : eff.toFixed(1) + '%'}</b></div>
            </div>
        </div>
        <div class="sp-table" style="--sp-pip-width:${tier.pipWidth}px; --sp-pip-gap:${tier.pipGap}px; --sp-group-gap:${tier.groupGap}px;">
            <div class="sp-row sp-head"><span class="sp-name"></span>${headerCells}<span class="sp-total"></span></div>
            ${rowsHTML}
        </div>
        ${buildPipLegendHTML()}
        </div>
    `;
    document.getElementById('seasonPipsOverlay').classList.add('active');
}

// saves the whole pips overlay as a png
async function captureSeasonPips() {
    const btn    = document.getElementById('spCaptureBtn');
    const source = document.getElementById('seasonPipsCapture');
    if (!btn || !source) return;

    if (typeof html2canvas !== 'function') {
        alert('Image capture is not available (html2canvas did not load).');
        return;
    }

    const label = btn.textContent;
    btn.textContent = '⏳ Capturing...';
    btn.disabled    = true;

    const clone = source.cloneNode(true);
    clone.style.cssText = 'position:fixed; left:-100000px; top:0; width:max-content; padding:20px; background:#1a1a2e; color:#fcfcfc;';
    document.body.appendChild(clone);

    try {
        // let every name show in full (the overlay ellipsizes long ones), keeping the column aligned
        const names = [...clone.querySelectorAll('.sp-name')];
        names.forEach(n => { n.style.width = 'auto'; n.style.overflow = 'visible'; n.style.textOverflow = 'clip'; });
        const widest = Math.max(0, ...names.map(n => n.offsetWidth));
        if (widest > 0) names.forEach(n => { n.style.width = widest + 'px'; });

        // keep the canvas under common browser limits (iOS Safari: ~16.7M pixels)
        const area  = Math.max(1, clone.offsetWidth * clone.offsetHeight);
        const scale = Math.max(1, Math.min(2, Math.sqrt(14000000 / area)));

        const canvas = await html2canvas(clone, {
            backgroundColor: '#1a1a2e',
            scale:           scale,
            logging:         false,
            useCORS:         true,
            allowTaint:      false,
        });

        const title = clone.querySelector('.sp-title')?.textContent ?? 'pips';
        const a     = document.createElement('a');
        a.href      = canvas.toDataURL('image/png');
        a.download  = title.trim().replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60) + '.png';
        a.click();
    } catch (e) {
        alert('Capture failed: ' + e.message);
    } finally {
        clone.remove();
        btn.textContent = label;
        btn.disabled    = false;
    }
}

// ── events ───────────────────────────────────────────────────

// click a column header to sort the player table
document.addEventListener('click', e => {
    const header = e.target.closest('[data-aw-sort]');
    if (header) {
        const key = header.dataset.awSort;
        if (allWarsSort.key === key) {
            allWarsSort.dir = allWarsSort.dir === 'desc' ? 'asc' : 'desc';
        } else {
            allWarsSort = { key, dir: key === 'name' ? 'asc' : 'desc' };
        }
        renderAllWarsPlayerTable();
        return;
    }

    if (e.target.closest('#awPipsBtn')) openSeasonPipsOverlay();
    if (e.target.closest('#spCaptureBtn')) captureSeasonPips();
});

// season filter
document.addEventListener('change', e => {
    if (e.target.id !== 'awSeasonSelect') return;
    allWarsSeason = e.target.value;
    renderAllWars();
});