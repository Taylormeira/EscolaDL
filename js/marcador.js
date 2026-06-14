/* =====================================================
   MARCADOR DE VÔLEI – Escola DL
   marcador.js
   ===================================================== */

// ── Estado da partida ───────────────────────────────────
let state = {
    scoreA:        0,
    scoreB:        0,
    setsA:         0,
    setsB:         0,
    currentSet:    1,
    setsConfig:    1,       // melhor de 1, 3 ou 5
    serving:       'A',     // quem está sacando
    history:       [],      // histórico de sets
    timerSeconds:  0,
    timerRunning:  false,
    timerInterval: null,
    matchOver:     false,
};

// ── Inicialização ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    render();
});

// ── Configuração de sets ─────────────────────────────────
function setSetsConfig(n) {
    if (state.matchOver) return;

    state.setsConfig = n;

    document.querySelectorAll('.config-btn').forEach(b => b.classList.remove('active'));
    const ids = { 1: 'btn1set', 3: 'btn3sets', 5: 'btn5sets' };
    document.getElementById(ids[n]).classList.add('active');

    // Esconde placar de sets quando for melhor de 1
    document.getElementById('setsScore').style.display = n === 1 ? 'none' : 'flex';
}

// ── Alterar placar ───────────────────────────────────────
function changeScore(team, delta) {
    if (state.matchOver) return;

    if (team === 'A') {
        state.scoreA = Math.max(0, state.scoreA + delta);
        if (delta > 0) state.serving = 'A';
    } else {
        state.scoreB = Math.max(0, state.scoreB + delta);
        if (delta > 0) state.serving = 'B';
    }

    render();
    checkSetWin();
}

// ── Verificar fim de set ─────────────────────────────────
function checkSetWin() {
    const a = state.scoreA;
    const b = state.scoreB;

    // Set normal: 25 pts com vantagem de 2
    // Tie-break (set decisivo): 15 pts com vantagem de 2
    const isTiebreak = (state.setsConfig >= 3) && isLastSet();
    const target = isTiebreak ? 15 : 25;

    const aWon = a >= target && (a - b) >= 2;
    const bWon = b >= target && (b - a) >= 2;

    if (!aWon && !bWon) return;

    const winner      = aWon ? 'A' : 'B';
    const nameWinner  = winner === 'A'
        ? (document.getElementById('nameA').value || 'Time A')
        : (document.getElementById('nameB').value || 'Time B');

    // Salva histórico do set
    state.history.push({
        set:    state.currentSet,
        scoreA: state.scoreA,
        scoreB: state.scoreB,
        winner: nameWinner,
    });

    if (winner === 'A') state.setsA++;
    else                state.setsB++;

    const setsNeeded = Math.ceil(state.setsConfig / 2);

    if (state.setsA >= setsNeeded || state.setsB >= setsNeeded) {
        state.matchOver = true;
        render();
        showWinner(nameWinner);
        return;
    }

    // Próximo set automático
    state.scoreA   = 0;
    state.scoreB   = 0;
    state.currentSet++;
    state.serving  = winner === 'A' ? 'B' : 'A'; // quem perdeu começa sacando
    render();
    renderHistory();
}

function isLastSet() {
    const setsNeeded = Math.ceil(state.setsConfig / 2);
    return (state.setsA === setsNeeded - 1 && state.setsB === setsNeeded - 1);
}

// ── Ações ────────────────────────────────────────────────
function proxSet() {
    if (state.matchOver) return;

    const nameA = document.getElementById('nameA').value || 'Time A';
    const nameB = document.getElementById('nameB').value || 'Time B';

    state.history.push({
        set:    state.currentSet,
        scoreA: state.scoreA,
        scoreB: state.scoreB,
        winner: state.scoreA > state.scoreB ? nameA
              : state.scoreB > state.scoreA ? nameB
              : '—',
    });

    if      (state.scoreA > state.scoreB) state.setsA++;
    else if (state.scoreB > state.scoreA) state.setsB++;

    state.scoreA = 0;
    state.scoreB = 0;
    state.currentSet++;
    render();
    renderHistory();
}

function resetSet() {
    if (state.matchOver) return;
    state.scoreA = 0;
    state.scoreB = 0;
    render();
}

function resetAll() {
    stopTimer();

    state = {
        scoreA:        0,
        scoreB:        0,
        setsA:         0,
        setsB:         0,
        currentSet:    1,
        setsConfig:    state.setsConfig,
        serving:       'A',
        history:       [],
        timerSeconds:  0,
        timerRunning:  false,
        timerInterval: null,
        matchOver:     false,
    };

    document.getElementById('winnerBanner').style.display = 'none';
    document.getElementById('setsHistory').innerHTML = '';
    render();
}

// ── Timer ────────────────────────────────────────────────
function toggleTimer() {
    if (state.timerRunning) stopTimer();
    else                    startTimer();
}

function startTimer() {
    state.timerRunning  = true;
    state.timerInterval = setInterval(() => {
        state.timerSeconds++;
        renderTimer();
    }, 1000);

    const btn = document.getElementById('btnTimer');
    btn.textContent = '⏸ Pausar';
    btn.classList.add('running');
}

function stopTimer() {
    clearInterval(state.timerInterval);
    state.timerRunning = false;

    const btn = document.getElementById('btnTimer');
    if (btn) {
        btn.textContent = '▶ Continuar';
        btn.classList.remove('running');
    }
}

function renderTimer() {
    const m = Math.floor(state.timerSeconds / 60);
    const s = state.timerSeconds % 60;
    document.getElementById('timerDisplay').textContent =
        String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

// ── Render principal ─────────────────────────────────────
function render() {
    // Placar
    setWithBump('scoreA', state.scoreA);
    setWithBump('scoreB', state.scoreB);

    // Sets
    document.getElementById('setsAVal').textContent = state.setsA;
    document.getElementById('setsBVal').textContent = state.setsB;

    const setsNeeded = Math.ceil(state.setsConfig / 2);
    document.getElementById('setsA').classList.toggle('winning', state.setsA >= setsNeeded);
    document.getElementById('setsB').classList.toggle('winning', state.setsB >= setsNeeded);

    // Indicador de set / tie-break
    const isTiebreak = state.setsConfig >= 3 && isLastSet();
    document.getElementById('setIndicator').textContent =
        isTiebreak ? 'TIE-BREAK' : `SET ${state.currentSet}`;

    // Indicador de saque
    document.getElementById('serveA').style.visibility = state.serving === 'A' ? 'visible' : 'hidden';
    document.getElementById('serveB').style.visibility = state.serving === 'B' ? 'visible' : 'hidden';

    // Visibilidade do placar de sets
    document.getElementById('setsScore').style.display =
        state.setsConfig === 1 ? 'none' : 'flex';

    renderHistory();
}

// Animação de bump ao marcar ponto
let lastScoreA = 0;
let lastScoreB = 0;

function setWithBump(id, value) {
    const el   = document.getElementById(id);
    const prev = id === 'scoreA' ? lastScoreA : lastScoreB;

    el.textContent = value;

    if (value > prev) {
        el.classList.remove('bump');
        void el.offsetWidth; // força reflow para reiniciar a animação
        el.classList.add('bump');
        setTimeout(() => el.classList.remove('bump'), 200);
    }

    if (id === 'scoreA') lastScoreA = value;
    else                 lastScoreB = value;
}

// ── Histórico de sets ────────────────────────────────────
function renderHistory() {
    const container = document.getElementById('setsHistory');

    if (state.history.length === 0) {
        container.innerHTML = '';
        return;
    }

    container.innerHTML = state.history.map(h => `
        <div class="set-history-item">
            <span class="set-history-label">Set ${h.set}</span>
            <span class="set-history-score">${h.scoreA} – ${h.scoreB}</span>
            <span class="set-history-winner">✦ ${h.winner}</span>
        </div>
    `).join('');
}

// ── Banner de vencedor ───────────────────────────────────
function showWinner(name) {
    const banner = document.getElementById('winnerBanner');
    banner.innerHTML  = `🏆 ${name} venceu a partida! 🏆`;
    banner.style.display = 'block';
    stopTimer();
}
