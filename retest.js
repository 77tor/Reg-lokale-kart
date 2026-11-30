/* ==========================================================================
   MODUL: RETEST ETTER KURS (v.2)
   Lagres isolert under retest_kartlegging/{aar}/{fag}/{periode}/{trinn}/{klasse}
   ========================================================================== */

function aapneRetestModul() {
    // Lukk brukermenyen
    const dd = document.getElementById('userDropdown');
    if (dd) dd.classList.remove('show');

    let modal = document.getElementById('retest-modal-overlay');
    if (!modal) {
        modal = byggRetestModalHTML();
        document.body.appendChild(modal);
    }

    // Speil nedtrekksmenyene fra hovedsiden (mAar, mPeriode, mFag, mTrinn, mKlasse)
    const speilMeny = (hovedId, rtId) => {
        const hoved = document.getElementById(hovedId);
        const rt = document.getElementById(rtId);
        if (hoved && rt) {
            rt.innerHTML = hoved.innerHTML;
            rt.value = hoved.value;
        }
    };
    speilMeny('mAar', 'rt-aar');
    speilMeny('mPeriode', 'rt-periode');
    speilMeny('mFag', 'rt-fag');
    speilMeny('mTrinn', 'rt-trinn');
    speilMeny('mKlasse', 'rt-klasse');

    modal.style.display = 'flex';
    lastRetestData();
}

function lukkRetestModul() {
    const modal = document.getElementById('retest-modal-overlay');
    if (modal) modal.style.display = 'none';
}

function byggRetestModalHTML() {
    const style = document.createElement('style');
    style.textContent = `
        #retest-modal-overlay {
            position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65);
            display: none; align-items: center; justify-content: center;
            z-index: 9999; padding: 16px; box-sizing: border-box;
        }
        .rt-window {
            background: #fff;
            width: 95vw;
            max-width: 1320px;
            height: 82vh;
            min-height: 500px;
            max-height: 820px;
            border-radius: 12px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.25);
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }
        .rt-header {
            background: #1e3a8a; color: #fff; padding: 14px 22px;
            display: flex; justify-content: space-between; align-items: center;
            flex-shrink: 0;
        }
        .rt-header h2 { margin: 0; font-size: 1.15rem; display: flex; align-items: center; gap: 10px; }
        .rt-badge { background: #3b82f6; font-size: 0.75rem; padding: 3px 9px; border-radius: 99px; font-weight: 600; }
        .rt-close { background: none; border: none; color: #fff; font-size: 1.6rem; cursor: pointer; line-height: 1; }
        .rt-body {
            padding: 16px 20px;
            overflow: hidden;
            flex: 1;
            display: flex;
            flex-direction: column;
        }
        .rt-filters {
            display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
            gap: 12px; background: #f8fafc; padding: 12px 14px; border-radius: 8px; border: 1px solid #e2e8f0;
            margin-bottom: 16px;
            flex-shrink: 0;
        }
        .rt-filters label { display: block; font-size: 0.78rem; font-weight: 600; color: #475569; margin-bottom: 4px; }
        .rt-filters select { width: 100%; padding: 6px 9px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; font-size: 0.9rem; }
        
        /* Responsiv to-kolonne layout som fyller hele høyden i modalen */
        .rt-layout {
            display: grid;
            grid-template-columns: minmax(250px, 290px) minmax(0, 1fr);
            gap: 18px;
            flex: 1;
            min-height: 0;
            align-items: stretch;
        }
        @media (max-width: 860px) {
            .rt-layout { grid-template-columns: 1fr; overflow-y: auto; }
        }

        .rt-student-picker {
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            background: #f8fafc;
            padding: 12px;
            height: 100%;
            box-sizing: border-box;
            overflow-y: auto;
        }
        .rt-student-picker h3 { margin: 0 0 4px 0; font-size: 0.95rem; color: #1e293b; text-align: left; }
        
        /* Fikser checkbox + navn slik at global CSS ikke ødelegger */
        .rt-student-item {
            display: flex !important;
            align-items: center !important;
            justify-content: flex-start !important;
            gap: 10px !important;
            padding: 6px 8px !important;
            margin: 2px 0 !important;
            border-radius: 6px;
            cursor: pointer;
            font-size: 0.88rem;
            font-weight: 400 !important;
            color: #1e293b;
            text-align: left !important;
        }
        .rt-student-item:hover { background: #e2e8f0; }
        .rt-student-item input[type="checkbox"] {
            width: 16px !important;
            height: 16px !important;
            min-width: 16px !important;
            margin: 0 !important;
            padding: 0 !important;
            cursor: pointer;
            flex-shrink: 0;
        }
        .rt-student-name {
            flex: 1;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            text-align: left;
        }
        .rt-kritisk-badge {
            background: #fee2e2;
            color: #dc2626;
            font-weight: 700;
            font-size: 0.75rem;
            padding: 1px 6px;
            border-radius: 99px;
            flex-shrink: 0;
        }
        .rt-ikke-utfort-badge {
            background: #e2e8f0;
            color: #475569;
            font-weight: 700;
            font-size: 0.72rem;
            padding: 1px 6px;
            border-radius: 99px;
            flex-shrink: 0;
        }

        .rt-table-wrap {
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            overflow: auto;
            height: 100%;
            box-sizing: border-box;
            background: #fff;
        }
        .rt-table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
        .rt-table th { background: #f1f5f9; padding: 10px 8px; text-align: center; border-bottom: 1px solid #cbd5e1; color: #334155; white-space: nowrap; }
        .rt-table th:first-child, .rt-table td:first-child { text-align: left; padding-left: 14px; font-weight: 500; white-space: nowrap; }
        .rt-table td { padding: 8px; text-align: center; border-bottom: 1px solid #e2e8f0; }
        .rt-input {
            width: 54px !important; padding: 5px !important; margin: 0 auto !important;
            text-align: center; border: 1px solid #cbd5e1;
            border-radius: 5px; font-size: 0.92rem;
        }
        .rt-input:focus { outline: 2px solid #2563eb; border-color: #2563eb; }
        .rt-kritisk { background-color: #fee2e2 !important; color: #b91c1c; font-weight: 700; }
        .rt-ok { background-color: #dcfce7 !important; color: #15803d; font-weight: 700; }
        .rt-footer {
            padding: 12px 20px; background: #f8fafc; border-top: 1px solid #e2e8f0;
            display: flex; justify-content: space-between; align-items: center; gap: 12px;
            flex-shrink: 0;
        }
        .rt-btn-save {
            background: #16a34a; color: #fff; border: none; padding: 9px 18px;
            border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 0.92rem;
        }
        .rt-btn-save:hover { background: #15803d; }
    `;
    document.head.appendChild(style);

    const overlay = document.createElement('div');
    overlay.id = 'retest-modal-overlay';
    overlay.innerHTML = `
        <div class="rt-window">
            <div class="rt-header">
                <h2>🔄 Retest etter kurs <span class="rt-badge">v.2 – Påvirker ikke klassesnitt</span></h2>
                <button class="rt-close" onclick="lukkRetestModul()" title="Lukk">&times;</button>
            </div>
            <div class="rt-body">
                <div class="rt-filters">
                    <div><label>Skoleår</label><select id="rt-aar" onchange="lastRetestData()"></select></div>
                    <div><label>Periode</label><select id="rt-periode" onchange="lastRetestData()"></select></div>
                    <div><label>Fag</label><select id="rt-fag" onchange="lastRetestData()"></select></div>
                    <div><label>Trinn</label><select id="rt-trinn" onchange="lastRetestData()"></select></div>
                    <div><label>Klasse</label><select id="rt-klasse" onchange="lastRetestData()"></select></div>
                </div>

                <div class="rt-layout">
                    <div class="rt-student-picker">
                        <h3>1. Kryss av kurselever</h3>
                        <p style="font-size:0.78rem; color:#64748b; margin:0 0 10px 0; text-align:left;">
                            Velg elevene som skal ha registrert retest:
                        </p>
                        <div id="rt-elevliste-checkbox">Laster elever...</div>
                    </div>

                    <div class="rt-table-wrap">
                        <table class="rt-table" id="rt-poeng-tabell">
                            <thead><tr><th>Velg elever til venstre for å registrere poeng</th></tr></thead>
                            <tbody></tbody>
                        </table>
                    </div>
                </div>
            </div>
            <div class="rt-footer">
                <span id="rt-status-tekst" style="font-size:0.85rem; color:#64748b;">Lagres kun på enkelteleven (v.2).</span>
                <div style="display:flex; gap:10px;">
                    <button type="button" onclick="lukkRetestModul()" style="padding:9px 15px; border:1px solid #cbd5e1; background:#fff; border-radius:6px; cursor:pointer;">Lukk</button>
                    <button type="button" class="rt-btn-save" onclick="lagreRetestResultater()">💾 Lagre retest-resultater</button>
                </div>
            </div>
        </div>
    `;
    return overlay;
}

let rtValgteElever = new Set();
let rtEksisterendeData = {};
let rtKlasseElever = [];
let rtGjeldendeOppsett = null;

function rtEscapeAttr(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

async function lastRetestData() {
    const aar = document.getElementById('rt-aar').value;
    const periode = document.getElementById('rt-periode').value;
    const fag = document.getElementById('rt-fag').value;
    const trinn = document.getElementById('rt-trinn').value;
    const klasse = document.getElementById('rt-klasse').value;

    const cbContainer = document.getElementById('rt-elevliste-checkbox');
    document.getElementById('rt-status-tekst').textContent = 'Lagres kun på enkelteleven (v.2).';

    // Hent samme oppgaveoppsett som hovedprøven
    rtGjeldendeOppsett = typeof hentOppsettSpesifikk === 'function'
        ? hentOppsettSpesifikk(aar, fag, periode, trinn)
        : null;

    if (!aar || !periode || !fag || !trinn || !klasse) {
        rtKlasseElever = [];
        rtValgteElever = new Set();
        cbContainer.innerHTML = '<em style="color:#64748b; font-size:0.85rem;">Velg skoleår, periode, fag, trinn og klasse i menyen over for å se elevliste.</em>';
        tegnRetestTabell();
        return;
    }

    cbContainer.innerHTML = 'Henter klasseliste...';

    // 1. Hent klasselisten fra ordinær kartlegging for valgt år/fag/periode/trinn/klasse
    const ordSti = `kartlegging/${aar}/${fag}/${periode}/${trinn}/${klasse}`;
    const ordSnap = await db.ref(ordSti).once('value');
    const ordData = ordSnap.val() || {};

    // Samle elevnavn (filtrer bort slettede)
    const navnSett = new Set();
    Object.entries(ordData).forEach(([navn, info]) => {
        if (info && !info.slettet) navnSett.add(navn);
    });

    // 2. Hent allerede lagrede retest-data fra isolert sti
    const rtSti = `retest_kartlegging/${aar}/${fag}/${periode}/${trinn}/${klasse}`;
    const rtSnap = await db.ref(rtSti).once('value');
    rtEksisterendeData = rtSnap.val() || {};

    // Sørg for at eventuelle elever som allerede har retest også er med i listen
    Object.keys(rtEksisterendeData).forEach(navn => navnSett.add(navn));

    rtKlasseElever = Array.from(navnSett).sort((a, b) => a.localeCompare(b, 'nb'));
    rtValgteElever = new Set(Object.keys(rtEksisterendeData));

    if (rtKlasseElever.length === 0) {
        cbContainer.innerHTML = '<em style="color:#64748b; font-size:0.85rem;">Ingen elever funnet i denne klassen for valgt prøve.</em>';
    } else {
        cbContainer.innerHTML = rtKlasseElever.map((navn, idx) => {
            const erValgt = rtValgteElever.has(navn);
            const ordInfo = ordData[navn];
            
            let statusMerk = '';
            if (ordInfo) {
                if (ordInfo.ikkeGjennomfort === true) {
                    statusMerk = `<span class="rt-ikke-utfort-badge" title="Ikke gjennomført ordinær prøve">—</span>`;
                } else if (ordInfo.sum !== undefined && rtGjeldendeOppsett && ordInfo.sum <= rtGjeldendeOppsett.grenseTotal) {
                    statusMerk = `<span class="rt-kritisk-badge" title="Under kritisk grense på ordinær prøve (${ordInfo.sum} p)">!</span>`;
                }
            }

            return `
                <label class="rt-student-item" title="${rtEscapeAttr(navn)}">
                    <input type="checkbox" data-idx="${idx}" ${erValgt ? 'checked' : ''} 
                           onchange="toggleRetestElev(${idx}, this.checked)">
                    <span class="rt-student-name">${navn}</span>
                    ${statusMerk}
                </label>
            `;
        }).join('');
    }

    tegnRetestTabell();
}

function toggleRetestElev(idx, skalMed) {
    const navn = rtKlasseElever[idx];
    if (!navn) return;
    if (skalMed) {
        rtValgteElever.add(navn);
    } else {
        rtValgteElever.delete(navn);
    }
    tegnRetestTabell();
}

function tegnRetestTabell() {
    const tabell = document.getElementById('rt-poeng-tabell');
    const oppsett = rtGjeldendeOppsett;

    if (!oppsett || !oppsett.oppgaver) {
        tabell.innerHTML = '<thead><tr><th>Fant ikke oppgaveoppsett for valgt fag/trinn/periode.</th></tr></thead>';
        return;
    }

    const aktiveElever = rtKlasseElever.filter(navn => rtValgteElever.has(navn));
    if (aktiveElever.length === 0) {
        tabell.innerHTML = `
            <thead><tr><th>Ingen elever krysset av</th></tr></thead>
            <tbody><tr><td style="padding:24px; color:#64748b; text-align:center;">
                Kryss av én eller flere elever i listen til venstre for å legge inn resultater fra retesten.<br>
                <small>(Rødt <strong style="color:#dc2626;">!</strong> = under kritisk grense &nbsp;|&nbsp; Grått <strong>—</strong> = ikke gjennomført ordinær prøve.)</small>
            </td></tr></tbody>`;
        return;
    }

    let thead = `<tr><th>Elevnavn (Retest v.2)</th>`;
    oppsett.oppgaver.forEach(oppg => {
        thead += `<th>${oppg.navn}<br><small style="font-weight:400; color:#64748b;">max ${oppg.maks}</small></th>`;
    });
    thead += `
        <th>Sum<br><small style="font-weight:400; color:#64748b;">(Kritisk: ≤${oppsett.grenseTotal})</small></th>
        <th style="width:90px;">Status</th>
        <th style="width:45px;" title="Slett retest"></th>
    </tr>`;

    let tbody = '';
    aktiveElever.forEach((navn) => {
        const erLagretFraFor = Boolean(rtEksisterendeData[navn]);
        const lagret = rtEksisterendeData[navn]?.poeng || [];
        const safeNavn = rtEscapeAttr(navn);

        const statusBadge = erLagretFraFor
            ? `<span class="rt-rad-status" style="color:#15803d; font-size:0.78rem; font-weight:600;">✔ Lagret</span>`
            : `<span class="rt-rad-status" style="color:#d97706; font-size:0.78rem; font-weight:600;">● Ny</span>`;

        tbody += `<tr data-elev-navn="${safeNavn}"><td>${navn}</td>`;
        oppsett.oppgaver.forEach((oppg, oppgIdx) => {
            const val = lagret[oppgIdx] !== undefined ? lagret[oppgIdx] : '';
            tbody += `
                <td>
                    <input type="number" class="rt-input" min="0" max="${oppg.maks}" 
                           data-oppg-idx="${oppgIdx}" value="${val}"
                           oninput="oppdaterRetestRadSum(this, ${oppg.maks}, ${oppsett.grenseTotal}, true)">
                </td>`;
        });
        tbody += `
            <td class="rt-sum-celle">-</td>
            <td style="white-space:nowrap;">${statusBadge}</td>
            <td>
                <button type="button" onclick="slettRetestElev(this)" title="Slett retest for ${safeNavn}"
                        style="background:none; border:none; cursor:pointer; font-size:1rem; padding:4px 6px; border-radius:4px; opacity:0.75;"
                        onmouseover="this.style.opacity='1'; this.style.background='#fee2e2';"
                        onmouseout="this.style.opacity='0.75'; this.style.background='none';">
                    🗑️
                </button>
            </td>
        </tr>`;
    });

    tabell.innerHTML = `<thead>${thead}</thead><tbody>${tbody}</tbody>`;

    // Beregn sum ved innlasting uten å markere raden som "endret"
    tabell.querySelectorAll('tbody tr').forEach(tr => {
        const forsteInput = tr.querySelector('input');
        if (forsteInput) oppdaterRetestRadSum(forsteInput, Number(forsteInput.max), oppsett.grenseTotal, false);
    });
}

function oppdaterRetestRadSum(inputEl, maxVerdi, kritiskGrense, erBrukerEndring = true) {
    if (inputEl.value !== '' && Number(inputEl.value) > maxVerdi) inputEl.value = maxVerdi;
    if (inputEl.value !== '' && Number(inputEl.value) < 0) inputEl.value = 0;

    const tr = inputEl.closest('tr');
    const inputs = tr.querySelectorAll('.rt-input');
    let sum = 0;
    let harTall = false;

    inputs.forEach(inp => {
        if (inp.value !== '') {
            sum += Number(inp.value);
            harTall = true;
        }
    });

    const sumCelle = tr.querySelector('.rt-sum-celle');
    if (!harTall) {
        sumCelle.textContent = '-';
        sumCelle.className = 'rt-sum-celle';
    } else {
        sumCelle.textContent = sum;
        sumCelle.className = 'rt-sum-celle ' + (sum <= kritiskGrense ? 'rt-kritisk' : 'rt-ok');
    }

    // Hvis brukeren redigerer et tall, vis tydelig at endringen ikke er lagret ennå
    if (erBrukerEndring) {
        const statusEl = tr.querySelector('.rt-rad-status');
        if (statusEl) {
            statusEl.textContent = '● Endret';
            statusEl.style.color = '#d97706';
        }
    }
}

async function slettRetestElev(btnEl) {
    const tr = btnEl.closest('tr');
    const navn = tr.dataset.elevNavn;
    if (!navn) return;

    const erLagretIDb = Boolean(rtEksisterendeData[navn]);

    // Spør om bekreftelse hvis eleven allerede har lagrede resultater
    if (erLagretIDb) {
        const bekreft = confirm(`Er du sikker på at du vil slette retest-resultatet for ${navn}?`);
        if (!bekreft) return;

        const aar = document.getElementById('rt-aar').value;
        const periode = document.getElementById('rt-periode').value;
        const fag = document.getElementById('rt-fag').value;
        const trinn = document.getElementById('rt-trinn').value;
        const klasse = document.getElementById('rt-klasse').value;

        const elevSti = `retest_kartlegging/${aar}/${fag}/${periode}/${trinn}/${klasse}/${navn}`;
        await db.ref(elevSti).remove();
        delete rtEksisterendeData[navn];
    }

    // Fjern fra valgte elever og fjern haken i listen til venstre
    rtValgteElever.delete(navn);
    const idx = rtKlasseElever.indexOf(navn);
    if (idx !== -1) {
        const cb = document.querySelector(`#rt-elevliste-checkbox input[data-idx="${idx}"]`);
        if (cb) cb.checked = false;
    }

    document.getElementById('rt-status-tekst').innerHTML =
        `<span style="color:#b91c1c;">🗑️ Fjernet retest for <strong>${navn}</strong>.</span>`;

    tegnRetestTabell();
}

async function lagreRetestResultater() {
    const aar = document.getElementById('rt-aar').value;
    const periode = document.getElementById('rt-periode').value;
    const fag = document.getElementById('rt-fag').value;
    const trinn = document.getElementById('rt-trinn').value;
    const klasse = document.getElementById('rt-klasse').value;
    const statusEl = document.getElementById('rt-status-tekst');

    const rtSti = `retest_kartlegging/${aar}/${fag}/${periode}/${trinn}/${klasse}`;
    const nyttObjekt = {};

    document.querySelectorAll('#rt-poeng-tabell tbody tr[data-elev-navn]').forEach(tr => {
        const navn = tr.dataset.elevNavn;
        const poeng = [];
        let sum = 0;
        let harVerdi = false;

        tr.querySelectorAll('.rt-input').forEach(inp => {
            if (inp.value !== '') {
                const v = Number(inp.value);
                poeng.push(v);
                sum += v;
                harVerdi = true;
            } else {
                poeng.push(0);
            }
        });

        if (harVerdi) {
            nyttObjekt[navn] = {
                poeng,
                sum,
                datoRegistrert: new Date().toISOString().split('T')[0],
                versjon: 'v.2'
            };
        }
    });

    statusEl.textContent = 'Lagrer...';
    await db.ref(rtSti).set(nyttObjekt);
    rtEksisterendeData = nyttObjekt;
    tegnRetestTabell();
    statusEl.innerHTML = `<strong style="color:#15803d;">✔ Lagret! (${Object.keys(nyttObjekt).length} elever oppdatert i v.2)</strong>`;
}