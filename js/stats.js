// handle all the stat related things.

// fights behind each synergy dropdown. the html is only built the first time a
// dropdown is opened (see the click listener below), not when the stats render.
const synergyFightStore = new Map();   // key -> { fights, perspective }

document.addEventListener('click', e => {
    const card = e.target.closest('[data-synergy-key]');
    if (!card) return;

    const body      = card.nextElementSibling;
    const arrow     = card.querySelector('.team-expand-arrow');
    const opening   = body.style.display !== 'block';

    body.style.display  = opening ? 'block' : 'none';
    arrow.textContent   = opening ? '▼' : '▶';

    if (opening && !body.dataset.rendered) {
        const entry = synergyFightStore.get(card.dataset.synergyKey);
        if (entry) {
            body.querySelector('.synergy-fights').innerHTML =
                entry.fights.map(b => createCompactBattleLineHTML(b, entry.perspective)).join('');
        }
        body.dataset.rendered = '1';
    }
});

// forget the stored fights for one scope ('g1', 'g2', 'all', ...). each view clears only its own.
function clearSynergyScope(scope) {
    for (const key of [...synergyFightStore.keys()]) {
        if (key.startsWith(scope + ':')) synergyFightStore.delete(key);
    }
}

// builds the synergy list for a group of players. scope namespaces the stored fights / element ids.
function formatSynergyComp(guildPlayers, teamType, scope, limit = 10) {
    const synergyCounts = {};   // synergy -> number of teams
    const synergyFights = {};   // synergy -> battles fought with that lineup

    guildPlayers.forEach(player => {
        // teams
        const teams = teamType === 'defense' ? player.defenseTeams : player.offenseTeams;
        teams.forEach(team => {
            if (team.isPlaceholder || !team.synergies) return;
            team.synergies.forEach(name => {
                synergyCounts[name] = (synergyCounts[name] || 0) + 1;
            });
        });

        // fights
        const battles = teamType === 'defense' ? player.battleDetailsAsDefender : player.battleDetailsAsAttacker;
        battles.forEach(b => {
            const names = (teamType === 'defense' ? b.defSynergies : b.attSynergies) || [];

            names.forEach(name => {
                (synergyFights[name] = synergyFights[name] || []).push(b);
            });
        });
    });

    const sortedSynergies = Object.entries(synergyCounts)
        .sort((a, b) => b[1] - a[1]);

    if (sortedSynergies.length === 0) return '<div class="team-no-teams">No synergies found</div>';

    const visible = sortedSynergies.slice(0, limit);
    const hidden  = sortedSynergies.slice(limit);

    const card = ([name, count]) =>
        createSynergyCard(name, count, teamType, synergyFights[name] || [], scope);

    let html = visible.map(card).join('');

    if (hidden.length > 0) {
        const hiddenId = `hidden-syn-${scope}-${teamType}`;
        const buttonId = `btn-${hiddenId}`;

        html += `
            <div id="${hiddenId}" style="display: none;">
                ${hidden.map(card).join('')}
            </div>
            <button id="${buttonId}" class="team-show-more-btn"
                    onclick="
                        const hidden = document.getElementById('${hiddenId}');
                        const btn = document.getElementById('${buttonId}');
                        if (hidden.style.display === 'none') {
                            hidden.style.display = 'block';
                            btn.textContent = 'Show less';
                        } else {
                            hidden.style.display = 'none';
                            btn.textContent = 'Show ${hidden.length} more...';
                        }
                    ">
                Show ${hidden.length} more...
            </button>
        `;
    }

    return html;
}

function createSynergyCard(synergyName, count, teamType, fights, scope) {
    const definition  = GW_SYNERGIES[synergyName];
    const perspective = teamType === 'defense' ? 'defender' : 'attacker';
    const key         = `${scope}:${teamType}:${synergyName}`;

    synergyFightStore.set(key, { fights, perspective });

    // icons for every required unit, plus the mow if the synergy requires one
    const requiredIds = [...(definition?.requiredUnits || [])];
    if (definition?.requiredMOW) requiredIds.push(definition.requiredMOW);

    const iconsHtml = requiredIds
        .map(id => `<img src="${getUnitIcon(id)}" alt="${id}" class="unit-icon-sm" title="${id}">`)
        .join('');

    // the fights themselves are rendered lazily, on first open.
    return `
        <div class="team-card clickable" data-synergy-key="${key}">
            <span class="team-name">
                <span class="team-expand-arrow">▶</span> ${synergyName}
                ${iconsHtml ? `<span class="team-icons-sm">${iconsHtml}</span>` : ''}
            </span>
            <span class="team-count">${count}</span>
        </div>
        <div class="team-variant-container">
            <div style="font-size:10px; color:#888; margin:4px 0;">${fights.length} fight${fights.length === 1 ? '' : 's'}</div>
            <div class="synergy-fights" style="max-height:320px; overflow-y:auto;">
                ${fights.length === 0 ? '<div style="color:#888; text-align:center; padding:8px; font-size:11px;">No fights recorded.</div>' : ''}
            </div>
        </div>
    `;
}

function renderStats() {
    clearSynergyScope('g1');
    clearSynergyScope('g2');
    scoreChartStore.clear();

    const statsGrid     = document.getElementById('statsGrid');
    const statsSection  = document.getElementById('statsSection');
    
    const guild1Players = Object.values(playerData).filter(p => p.guild === 1);
    const guild2Players = Object.values(playerData).filter(p => p.guild === 2);

    const guild1Progression = getZoneProgression(activityLogs, 1);
    const guild2Progression = getZoneProgression(activityLogs, 2);

    const guild1TotalTokens = getGuildTotalTokens(guild1Players);
    const guild2TotalTokens = getGuildTotalTokens(guild2Players);
    
    const guild1TokensRemaining = guild1Players.reduce((sum, p) => sum + p.tokensRemaining, 0);
    const guild2TokensRemaining = guild2Players.reduce((sum, p) => sum + p.tokensRemaining, 0);


    // get the war progression
    const formatProgression = (progression) => {
        if (progression.length === 0) return 'No zones destroyed yet';
        
        return progression.map(item => {
            if (item.type === 'wipeout') {
                return `<span style="color: #fbbf24; font-weight: bold;">WIPE (${item.attempts})</span>`;
            } else {
                return `<span style="font-weight: bold;">${item.name} (${item.attempts})</span>`;
            }
        }).join(' ➡️ ');
    };

    // format team composition stats for a guild
    function formatTeamComp(guildPlayers, teamType, limit = 10) {
        const teamCounts = {};
        const metaTeamGroups = {};
        const teamUnitsData = {}; 
        
        guildPlayers.forEach(player => {
            const teams = teamType === 'defense' ? player.defenseTeams : player.offenseTeams;
            
            teams.forEach(team => {
                if (team.isPlaceholder) return;
                
                const metaName = team.teamMetaName || 'Unknown';
                let metaTeam = team.metaTeam || metaName.replace(/\d+$/, '').trim();
                
                // group all mixed/unknown teams together
                if (metaName.toLowerCase().includes('mixed') || 
                    metaName.toLowerCase().includes('team') ||
                    metaName.toLowerCase().includes('unknown') ||
                    metaName === 'Unknown Team') {
                    metaTeam = 'Misc.';
                }
                
                teamCounts[metaName] = (teamCounts[metaName] || 0) + 1;
                
                if (!metaTeamGroups[metaTeam]) {
                    metaTeamGroups[metaTeam] = {};
                    teamUnitsData[metaTeam] = {}; // NEW
                }
                metaTeamGroups[metaTeam][metaName] = (metaTeamGroups[metaTeam][metaName] || 0) + 1;
                
                if (!teamUnitsData[metaTeam][metaName] && team.units) {
                    teamUnitsData[metaTeam][metaName] = team.units;
                }
            });
        });
        
        const metaTeamTotals = {};
        Object.entries(metaTeamGroups).forEach(([metaTeam, variants]) => {
            metaTeamTotals[metaTeam] = Object.values(variants).reduce((sum, count) => sum + count, 0);
        });
        
        const sortedMetaTeams = Object.entries(metaTeamTotals)
            .sort((a, b) => b[1] - a[1]);
        
        if (sortedMetaTeams.length === 0) return '<div class="team-no-teams">No teams found</div>';
        
        const visible = sortedMetaTeams.slice(0, limit);
        const hidden = sortedMetaTeams.slice(limit);
        
        let html = visible.map(([metaTeam, totalCount]) => {
            return createTeamCard(metaTeam, totalCount, metaTeamGroups[metaTeam], teamUnitsData[metaTeam], teamType);
        }).join('');
        
        if (hidden.length > 0) {
            const hiddenId = `hidden-${teamType}-${Math.random().toString(36).substr(2, 9)}`;
            const buttonId = `btn-${hiddenId}`;
            
            html += `
                <div id="${hiddenId}" style="display: none;">
                    ${hidden.map(([metaTeam, totalCount]) => {
                        return createTeamCard(metaTeam, totalCount, metaTeamGroups[metaTeam], teamUnitsData[metaTeam], teamType);
                    }).join('')}
                </div>
                <button id="${buttonId}" class="team-show-more-btn"
                        onclick="
                            const hidden = document.getElementById('${hiddenId}');
                            const btn = document.getElementById('${buttonId}');
                            if (hidden.style.display === 'none') {
                                hidden.style.display = 'block';
                                btn.textContent = 'Show less';
                            } else {
                                hidden.style.display = 'none';
                                btn.textContent = 'Show ${hidden.length} more...';
                            }
                        ">
                    Show ${hidden.length} more...
                </button>
            `;
        }
        
        return html;
    }

    function createTeamCard(metaTeam, totalCount, variants, teamUnitsData, teamType) {
        const variantCount  = Object.keys(variants).length;
        const expandId      = `expand-${teamType}-${metaTeam.replace(/\s/g, '-')}-${Math.random().toString(36).substr(2, 9)}`;
        
        let card = `
            <div class="team-card clickable" onclick="
                const details = document.getElementById('${expandId}');
                const arrow = this.querySelector('.team-expand-arrow');
                if (details.style.display === 'none' || details.style.display === '') {
                    details.style.display = 'block';
                    arrow.textContent = '▼';
                } else {
                    details.style.display = 'none';
                    arrow.textContent = '▶';
                }
            ">
                <span class="team-name">
                    <span class="team-expand-arrow">▶</span> ${metaTeam}
                </span>
                <span class="team-count">${totalCount}</span>
            </div>
        `;
        
        const sortedVariants = Object.entries(variants).sort((a, b) => b[1] - a[1]);
        card += `
            <div id="${expandId}" class="team-variant-container">
                ${sortedVariants.map(([variantName, count]) => {
                    // check meta teams first, display those in the meta style.
                    const teamDef = Object.entries(TEAM_META_DEFINITIONS).find(([key, def]) => key === variantName);
                    
                    let iconsHtml = '';
                    if (teamDef && teamDef[1].requiredUnits) {
                        // ...and display them.
                        iconsHtml = teamDef[1].requiredUnits
                            .map(unitId => `<img src="${getUnitIcon(unitId)}" alt="${unitId}" class="unit-icon" title="${unitId}">`)
                            .join('');
                    } else if (teamUnitsData && teamUnitsData[variantName]) {
                        // else, fallback to showing all units in the team that we don't consider meta.
                        iconsHtml = teamUnitsData[variantName]
                            .map(unitId => `<img src="${getUnitIcon(unitId)}" alt="${unitId}" class="unit-icon" title="${unitId}">`)
                            .join('');
                    }
                    
                    return `
                        <div class="team-variant-card">
                            <div class="variant-info">
                                <span>${variantName}</span>
                                ${iconsHtml ? `<div class="team-icons">${iconsHtml}</div>` : ''}
                            </div>
                            <span class="team-variant-count">${count}</span>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
        
        return card;
    }


    // calculate guild-specific battle stats
    const guild1Battles = {
        '0med': { hit: 0, cleanup: 0, failed: 0 },
        '1med': { hit: 0, cleanup: 0, failed: 0 },
        '2med': { hit: 0, cleanup: 0, failed: 0 },
        'npc':  0,
    };

    const guild2Battles = {
        '0med': { hit: 0, cleanup: 0, failed: 0 },
        '1med': { hit: 0, cleanup: 0, failed: 0 },
        '2med': { hit: 0, cleanup: 0, failed: 0 },
        'npc':  0,
    };
    
    guild1Players.forEach(player => {
        ['0med', '1med', '2med'].forEach(med => {
            guild1Battles[med].hit      += player.battles[med].hit;
            guild1Battles[med].cleanup  += player.battles[med].cleanup;
            guild1Battles[med].failed   += player.battles[med].failed;
        });
        guild1Battles['npc'] += player.defaultLines;
    });

    guild2Players.forEach(player => {
        ['0med', '1med', '2med'].forEach(med => {
            guild2Battles[med].hit      += player.battles[med].hit;
            guild2Battles[med].cleanup  += player.battles[med].cleanup;
            guild2Battles[med].failed   += player.battles[med].failed;
        });
        guild2Battles['npc'] += player.defaultLines;
    });

    guild1Battles.total = {
        hit:        guild1Battles['0med'].hit       + guild1Battles['1med'].hit     + guild1Battles['2med'].hit,
        cleanup:    guild1Battles['0med'].cleanup   + guild1Battles['1med'].cleanup + guild1Battles['2med'].cleanup,
        failed:     guild1Battles['0med'].failed    + guild1Battles['1med'].failed  + guild1Battles['2med'].failed,
        npc:        guild1Battles['npc']
    };

    guild2Battles.total = {
        hit:        guild2Battles['0med'].hit       + guild2Battles['1med'].hit     + guild2Battles['2med'].hit,
        cleanup:    guild2Battles['0med'].cleanup   + guild2Battles['1med'].cleanup + guild2Battles['2med'].cleanup,
        failed:     guild2Battles['0med'].failed    + guild2Battles['1med'].failed  + guild2Battles['2med'].failed,
        npc:        guild2Battles['npc']
    };

    const guild1Score = calculateGuildScore(guild1Progression, activityLogs, 1);
    const guild2Score = calculateGuildScore(guild2Progression, activityLogs, 2);

    // time left while the war runs, the winner once it's over
    const warStatusLine = getWarStatusLine(currentWar, { 1: guild1Score.totalScore, 2: guild2Score.totalScore });
    
    const formatStat = (count, type) => {
        if (count === 0) return `<span style="color: #b0b0b0;"></span>`;
        
        let color;
        if (type === 'hit')             color = '#4cec86'; // green, colorblind safe
        else if (type === 'cleanup')    color = '#fbbf24'; // yellow, colorblind safe
        else if (type === 'failed')     color = '#e45858'; // red, colorblind safe
        else                            color = '#23f8ff'; // blue, for npc lines

        if (count === 0) {
            return `<span style="color: #b0b0b0;">${count}</span>`;
        }
        
        return `<span style="color: ${color}; font-weight: bold;">${count}</span>`;
    };

    // pre/post flip efficiency per guild. null if that guild hasn't flipped yet.
    const getPhaseEfficiency = (teamIndex) => {
        const flipTime = getFlipTime(activityLogs, teamIndex);
        if (flipTime === null) return null;

        const pre  = { success: 0, tokens: 0, npc: 0 };
        const post = { success: 0, tokens: 0, npc: 0 };

        Object.values(battleData).forEach(b => {
            if (b.teamIndex !== teamIndex) return;

            const phase = b.createdOn < flipTime ? pre : post;
            phase.tokens++;
            if (b.npcLine) {
                phase.npc++;
            } else if (b.result === 'hit' || b.result === 'cleanup') {
                phase.success++;
            }
        });

        const eff = p => (p.tokens - p.npc) > 0
            ? ((p.success / (p.tokens - p.npc)) * 100).toFixed(1)
            : 0;

        return { pre: eff(pre), post: eff(post) };
    };

    const guild1PhaseEfficiency = getPhaseEfficiency(1);
    const guild2PhaseEfficiency = getPhaseEfficiency(2);

    // calculate efficiency and projections for Guild 1
    const guild1TokensUsed          = guild1Players.reduce((sum, p) => sum + p.tokensUsed, 0);
    const guild1SuccessfulAttacks   = guild1Battles.total.hit + guild1Battles.total.cleanup;
    const guild1Efficiency          = guild1TokensUsed > 0 ? ((guild1SuccessfulAttacks / (guild1TokensUsed - guild1Battles.total.npc)) * 100).toFixed(1) : 0;

    const guild1ScaleFactor         = guild1TokensUsed > 0 ? guild1TotalTokens / guild1TokensUsed : 0;
    const guild1ProjectedHits       = Math.round(guild1Battles.total.hit        * guild1ScaleFactor);
    const guild1ProjectedCleanup    = Math.round(guild1Battles.total.cleanup    * guild1ScaleFactor);
    const guild1ProjectedFailed     = Math.round(guild1Battles.total.failed     * guild1ScaleFactor);

    // calculate efficiency and projections for Guild 2
    const guild2TokensUsed          = guild2Players.reduce((sum, p) => sum + p.tokensUsed, 0);
    const guild2SuccessfulAttacks   = guild2Battles.total.hit + guild2Battles.total.cleanup;
    const guild2Efficiency          = guild2TokensUsed > 0 ? ((guild2SuccessfulAttacks / (guild2TokensUsed - guild2Battles.total.npc)) * 100).toFixed(1) : 0;

    const guild2ScaleFactor         = guild2TokensUsed > 0 ? guild2TotalTokens / guild2TokensUsed : 0;
    const guild2ProjectedHits       = Math.round(guild2Battles.total.hit        * guild2ScaleFactor);
    const guild2ProjectedCleanup    = Math.round(guild2Battles.total.cleanup    * guild2ScaleFactor);
    const guild2ProjectedFailed     = Math.round(guild2Battles.total.failed     * guild2ScaleFactor);

    const createTokenStatsTable = (title, tokensRemaining, totalTokens, tokenEfficiency, guildScore, phaseEfficiency = null, span = 2) => `
        <div class="stat-card span-${span}" style="text-align: left; padding: 15px;">
            <div style="font-size: 0.9em; margin-bottom: 8px; font-weight: bold; text-align: center;">${title}</div>
            <div style="display: flex; justify-content: center;">
                <div style="font-size: 12px; font-family: 'Courier New', monospace; line-height: 1.8; display: grid; grid-template-columns: max-content 1fr; column-gap: 8px;">
                    <span>🪙 Remaining:</span>  <span style="font-weight: bold;">${tokensRemaining}  (out of ${totalTokens})</span>
                    <span>🪙 Efficiency:</span> <span style="font-weight: bold;">${tokenEfficiency}%${phaseEfficiency ? ` (${phaseEfficiency.pre}% / ${phaseEfficiency.post}%)` : ''}</span>
                    <span>Player Score:</span>  <span style="font-weight: bold;">${guildScore.playerScore.toLocaleString()}</span>
                    <span>Total Score:</span>   <span style="font-weight: bold;">${guildScore.totalScore.toLocaleString()}</span>
                </div>
            </div>
        </div>
    `;

    const createBattleTable = (title, battles, projectedHits, projectedCleanups, projectedFails, span = 2) => `
        <div class="stat-card span-${span}">
            <div class="stat-label" style="margin-bottom: 10px; font-weight: bold; font-size: 0.9em;">${title}</div>
            <div style="display: flex; justify-content: center;">
                <div style="font-size: 12px; font-family: 'Courier New', monospace; line-height: 1.6; display: grid; grid-template-columns: max-content repeat(3, max-content); column-gap: 12px;">
                    <span>2med:</span>  <span style="text-align:left;">✅ ${formatStat(battles['2med'].hit, 'hit')}</span>    <span style="text-align:left;">🧹 ${formatStat(battles['2med'].cleanup, 'cleanup')}</span>    <span style="text-align:left;">🚫 ${formatStat(battles['2med'].failed, 'failed')}</span>
                    <span>1med:</span>  <span style="text-align:left;">✅ ${formatStat(battles['1med'].hit, 'hit')}</span>    <span style="text-align:left;">🧹 ${formatStat(battles['1med'].cleanup, 'cleanup')}</span>    <span style="text-align:left;">🚫 ${formatStat(battles['1med'].failed, 'failed')}</span>
                    <span>0med:</span>  <span style="text-align:left;">✅ ${formatStat(battles['0med'].hit, 'hit')}</span>    <span style="text-align:left;">🧹 ${formatStat(battles['0med'].cleanup, 'cleanup')}</span>    <span style="text-align:left;">🚫 ${formatStat(battles['0med'].failed, 'failed')}</span>
                    <span>totl:</span>  <span style="text-align:left;">✅ ${formatStat(battles.total.hit, 'hit')}</span>      <span style="text-align:left;">🧹 ${formatStat(battles.total.cleanup, 'cleanup')}</span>      <span style="text-align:left;">🚫 ${formatStat(battles.total.failed, 'failed')}</span>
                    <span></span> <span></span> <span></span> <span style="text-align:left;">🤖 ${formatStat(battles.total.npc, 'npc')}</span>
                    <span>estm:</span>  <span style="text-align:left;">✅ ${formatStat(projectedHits, 'hit')}</span>          <span style="text-align:left;">🧹 ${formatStat(projectedCleanups, 'cleanup')}</span>          <span style="text-align:left;">🚫 ${formatStat(projectedFails, 'failed')}</span>
                </div>
            </div>
        </div>
    `;

    // score-over-time chart. this only gathers the data and the html shell.
    const renderScoreChart = () => {
        const g1 = getScoreTimeline(activityLogs, 1);
        const g2 = getScoreTimeline(activityLogs, 2);
        if (g1.points.length === 0 && g2.points.length === 0) {
            return '<div style="color: #aaa; font-size: 12px; padding: 20px;">No scoring yet</div>';
        }

        const scheduled = findScheduledWar(currentWar);
        const allPoints = [...g1.points, ...g2.points];
        const allTimes  = allPoints.map(p => p.time);
        const t0        = Math.min(currentWar.startTime ?? Infinity, ...allTimes);
        const warEnd    = scheduled ? scheduled.endDate : t0 + GW_DURATION_HOURS * 3600000;
        const t1        = Math.max(warEnd, ...allTimes);

        const maxScore  = Math.max(...allPoints.map(p => p.score));
        // round the y axis up to a tidy number
        const rawStep   = maxScore / 5;
        const mag       = Math.pow(10, Math.floor(Math.log10(rawStep)));
        const step      = [1, 2, 2.5, 5, 10].map(m => m * mag).find(v => v >= rawStep);
        const yMax      = Math.ceil(maxScore / step) * step;

        const colors = { 1: '#4aa3ff', 2: '#ff9f43' };
        const names  = {
            1: document.getElementById('guild1Name').textContent,
            2: document.getElementById('guild2Name').textContent
        };

        const chartId = 'score-chart-' + (scoreChartStore.size + 1);
        scoreChartStore.set(chartId, {
            t0, t1, yMax, step, ended: hasWarEnded(currentWar),
            series: { 1: g1, 2: g2 }, names, colors
        });

        const legend = [1, 2].map(i =>
            `<span style="margin-right: 16px;"><span style="display:inline-block;width:14px;height:3px;background:${colors[i]};vertical-align:middle;margin-right:5px;"></span>${escapeHTML(names[i])}</span>`
        ).join('') + `<span style="color:#ddd;"><svg width="10" height="10" style="vertical-align:middle;margin-right:4px;"><circle cx="5" cy="5" r="4.5" fill="none" stroke="#fff" stroke-width="1.5"/></svg>Wipe</span>`;

        return `
            <div style="font-size: 12px; margin-bottom: 6px;">${legend}</div>
            <div class="score-chart" data-chart="${chartId}" style="position: relative;">
                <div class="score-svg"></div>
                <div class="score-tip" style="display:none; position:absolute; pointer-events:none; background:#222; border:1px solid #666; border-radius:4px; padding:6px 8px; font-size:11px; font-family:'Courier New', monospace; line-height:1.5; white-space:nowrap; z-index:5;"></div>
            </div>
        `;
    };

    statsGrid.innerHTML = `
        <div class="stat-card span-2" style="text-align: left; padding: 12px;">
            <div class="stat-label" style="margin-bottom: 10px; font-weight: bold; font-size: 0.9em; text-align: center;">${document.getElementById('guild1Name').textContent} Progression</div>
            <div style="font-size: 11px; line-height: 1.6; word-wrap: break-word; font-family: 'Roboto', monospace;">
                ${formatProgression(guild1Progression)}
            </div>
        </div>
                        
        <div class="stat-card span-4">
            <div class="stat-label" style="margin-bottom: 10px; font-weight: bold; font-size: 0.9em;">Global Battle Statistics</div>
            <div style="font-size: 12px; font-family: 'Courier New', monospace; line-height: 1.6;">
                <div style="margin-bottom: 2px; color: #fbbf24; font-weight: bold;">${escapeHTML(warStatusLine)}</div>
                <div style="margin-bottom: 8px; color: #aaa; font-size: 12px;">${currentSeasonKey ? `Season ${currentSeasonKey}` : 'Season unknown'}</div>
            </div>
            ${renderScoreChart()}
        </div>
        
        <div class="stat-card span-2" style="text-align: left; padding: 12px;">
            <div class="stat-label" style="margin-bottom: 10px; font-weight: bold; font-size: 0.9em; text-align: center;">${document.getElementById('guild2Name').textContent} Progression</div>
            <div style="font-size: 11px; line-height: 1.6; word-wrap: break-word; font-family: 'Roboto', monospace;">
                ${formatProgression(guild2Progression)}
            </div>
        </div>

        ${createTokenStatsTable(document.getElementById('guild1Name').textContent + ' Tokens',  guild1TokensRemaining, guild1TotalTokens,   guild1Efficiency, guild1Score, guild1PhaseEfficiency)}
        ${createBattleTable(document.getElementById('guild1Name').textContent + ' Battles',     guild1Battles,         guild1ProjectedHits, guild1ProjectedCleanup, guild1ProjectedFailed)}
        ${createBattleTable(document.getElementById('guild2Name').textContent + ' Battles',     guild2Battles,         guild2ProjectedHits, guild2ProjectedCleanup, guild2ProjectedFailed)}
        ${createTokenStatsTable(document.getElementById('guild2Name').textContent + ' Tokens',  guild2TokensRemaining, guild2TotalTokens,   guild2Efficiency, guild2Score, guild2PhaseEfficiency)}

        <!--
        <div class="stat-card span-4" style="text-align: left; padding: 12px;">
            <div class="stat-label" style="margin-bottom: 10px; font-weight: bold; font-size: 0.9em; text-align: center;">${document.getElementById('guild1Name').textContent} Team Composition</div>
            <div class="team-comp-grid" style="font-size: 11px;">
                <div>
                    <div style="color: #4cec86; font-weight: bold; margin-bottom: 8px; text-align: center;">Defense</div>
                    ${formatTeamComp(guild1Players, 'defense')}
                </div>
                <div>
                    <div style="color: #fbbf24; font-weight: bold; margin-bottom: 8px; text-align: center;">Offense</div>
                    ${formatTeamComp(guild1Players, 'offense')}
                </div>
            </div>
        </div>

        <div class="stat-card span-4" style="text-align: left; padding: 12px;">
            <div class="stat-label" style="margin-bottom: 10px; font-weight: bold; font-size: 0.9em; text-align: center;">${document.getElementById('guild2Name').textContent} Team Composition</div>
            <div class="team-comp-grid" style="font-size: 11px;">
                <div>
                    <div style="color: #4cec86; font-weight: bold; margin-bottom: 8px; text-align: center;">Defense</div>
                    ${formatTeamComp(guild2Players, 'defense')}
                </div>
                <div>
                    <div style="color: #fbbf24; font-weight: bold; margin-bottom: 8px; text-align: center;">Offense</div>
                    ${formatTeamComp(guild2Players, 'offense')}
                </div>
            </div>
        </div>
        -->

        <div class="stat-card span-4" style="text-align: left; padding: 12px;">
            <div class="stat-label" style="margin-bottom: 10px; font-weight: bold; font-size: 0.9em; text-align: center;">${document.getElementById('guild1Name').textContent} Synergies</div>
            <div class="team-comp-grid" style="font-size: 11px;">
                <div>
                    <div style="color: #4cec86; font-weight: bold; margin-bottom: 8px; text-align: center;">Defense</div>
                    ${formatSynergyComp(guild1Players, 'defense', 'g1')}
                </div>
                <div>
                    <div style="color: #fbbf24; font-weight: bold; margin-bottom: 8px; text-align: center;">Offense</div>
                    ${formatSynergyComp(guild1Players, 'offense', 'g1')}
                </div>
            </div>
        </div>

        <div class="stat-card span-4" style="text-align: left; padding: 12px;">
            <div class="stat-label" style="margin-bottom: 10px; font-weight: bold; font-size: 0.9em; text-align: center;">${document.getElementById('guild2Name').textContent} Synergies</div>
            <div class="team-comp-grid" style="font-size: 11px;">
                <div>
                    <div style="color: #4cec86; font-weight: bold; margin-bottom: 8px; text-align: center;">Defense</div>
                    ${formatSynergyComp(guild2Players, 'defense', 'g2')}
                </div>
                <div>
                    <div style="color: #fbbf24; font-weight: bold; margin-bottom: 8px; text-align: center;">Offense</div>
                    ${formatSynergyComp(guild2Players, 'offense', 'g2')}
                </div>
            </div>
        </div>
    `;
    
    // show stats section
    statsSection.style.display = 'block';

    // the charts need a visible card to measure, so draw them last
    document.querySelectorAll('.score-chart').forEach(drawScoreChart);
}

function drawScoreChart(wrap) {
    const chart = scoreChartStore.get(wrap.dataset.chart);
    if (!chart) return;

    const W = Math.round(wrap.clientWidth);
    if (W < 50) return;                    // not visible yet
    if (chart.W === W) return;             // already drawn at this width

    const narrow  = W < 520;
    const compact = W < 400;               // the global stats card: keep axis info to a minimum
    const H = compact ? 130 : (narrow ? 130 : 130);
    const L = compact ? 34 : (narrow ? 40 : 52), R = 8, T = 8, B = compact ? 22 : 28;
    const FONT = 11;                       // px. change this to resize the axis labels.

    Object.assign(chart, { W, H, L, R, T, B });

    const { t0, t1, yMax, step, ended, series, names, colors } = chart;
    const x = t => L + ((t - t0) / (t1 - t0)) * (W - L - R);
    const y = v => H - B - (v / yMax) * (H - T - B);

    // grid + axes
    let grid = '';
    let gi = 0;
    for (let v = 0; v <= yMax + 1e-6; v += step, gi++) {
        const label = true;
        //const label = gi % 2 === 0
        grid += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#555" stroke-opacity="0.45"/>`
              + (label ? `<text x="${L - 4}" y="${y(v) + 4}" text-anchor="end" fill="#bbb" font-size="${FONT}">${v >= 1000 ? (v / 1000) + 'k' : v}</text>` : '');
    }
    const totalHours = (t1 - t0) / 3600000;
    const hourStep   = (narrow || compact) ? 12 : (totalHours > 24 ? 6 : 3);
    for (let h = 0; h <= totalHours + 1e-6; h += hourStep) {
        const tx = x(t0 + h * 3600000);
        grid += `<line x1="${tx}" x2="${tx}" y1="${T}" y2="${H - B}" stroke="#555" stroke-opacity="0.25"/>`
              + `<text x="${tx}" y="${H - B + (compact ? 14 : 16)}" text-anchor="middle" fill="#bbb" font-size="${FONT}">${h}h</text>`;
    }

    // one line per guild. stepped, since the score only changes when something happens.
    const drawGuild = (idx) => {
        const tl = series[idx];
        if (tl.points.length === 0) return '';

        let d = `M ${x(t0)} ${y(0)}`;
        tl.points.forEach(p => { d += ` H ${x(p.time)} V ${y(p.score)}`; });
        // finished wars run flat to the end so the final score is visible
        d += ` H ${x(ended ? t1 : tl.points[tl.points.length - 1].time)}`;

        const dots = tl.wipes.map(w =>
            `<circle cx="${x(w.time)}" cy="${y(w.score)}" r="4.5" fill="transparent" stroke="#fff" stroke-width="1.5"><title>${escapeHTML(names[idx])}: wipe (${formatElapsed(w.time - t0)})</title></circle>`
        ).join('');

        return `<path d="${d}" fill="none" stroke="${colors[idx]}" stroke-width="2.2" stroke-linejoin="round"/>${dots}`;
    };

    const holder = wrap.querySelector('.score-svg');
    holder.style.position = 'relative';
    holder.style.height   = H + 'px';
    holder.innerHTML = `
        <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position: absolute; top: 0; left: 0; display: block;" role="img" aria-label="Guild score over time">
            ${grid}
            ${drawGuild(1)}
            ${drawGuild(2)}
            <line class="score-cursor" x1="0" x2="0" y1="${T}" y2="${H - B}" stroke="#fff" stroke-opacity="0.5" style="display:none; pointer-events:none;"/>
            <rect class="score-hit" x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="transparent"/>
        </svg>
    `;
}

// phones rotate / the window resizes: redraw at the new width.
window.addEventListener('resize', () => {
    document.querySelectorAll('.score-chart').forEach(drawScoreChart);
});

// ---- score chart helpers ----
const scoreChartStore = new Map();   // chart id -> geometry + series, for the hover tooltip

// "12h 05m" from a duration in ms
function formatElapsed(ms) {
    const mins = Math.max(0, Math.round(ms / 60000));
    return `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;
}

document.addEventListener('mousemove', e => {
    const hit = e.target.closest && e.target.closest('.score-hit');
    document.querySelectorAll('.score-chart').forEach(el => {
        if (!hit || !el.contains(hit)) {
            el.querySelector('.score-tip').style.display    = 'none';
            el.querySelector('.score-cursor').style.display = 'none';
        }
    });
    if (!hit) return;

    const wrap  = hit.closest('.score-chart');
    const chart = scoreChartStore.get(wrap.dataset.chart);
    const svg   = wrap.querySelector('svg');
    const tip   = wrap.querySelector('.score-tip');
    const line  = wrap.querySelector('.score-cursor');
    if (!chart) return;

    // mouse -> svg coords -> time
    const rect  = svg.getBoundingClientRect();
    const sx    = (e.clientX - rect.left) * (chart.W / rect.width);
    const frac  = Math.min(1, Math.max(0, (sx - chart.L) / (chart.W - chart.L - chart.R)));
    const t     = chart.t0 + frac * (chart.t1 - chart.t0);

    const scoreAt = (tl) => {
        let s = 0;
        for (const p of tl.points) { if (p.time <= t) s = p.score; else break; }
        return s;
    };

    line.setAttribute('x1', sx);
    line.setAttribute('x2', sx);
    line.style.display = 'block';

    const row = i => `<div><span style="color:${chart.colors[i]};">●</span> ${escapeHTML(chart.names[i])}: <b>${scoreAt(chart.series[i]).toLocaleString()}</b></div>`;
    tip.innerHTML = `<div style="color:#aaa;">${formatElapsed(t - chart.t0)} &middot; ${new Date(t).toLocaleString()}</div>${row(1)}${row(2)}`;
    tip.style.display = 'block';

    // keep the tooltip inside the chart; flip to the left of the cursor near the right edge
    const wrapRect = wrap.getBoundingClientRect();
    const px       = e.clientX - wrapRect.left;
    let left = px > wrapRect.width - tip.offsetWidth - 20 ? px - tip.offsetWidth - 12 : px + 12;
    tip.style.left = Math.max(0, Math.min(left, wrapRect.width - tip.offsetWidth)) + 'px';
    tip.style.top  = '8px';
});
