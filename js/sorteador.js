/**
 * Sorteador – Escola de Voleibol Diego Lara
 * Lógica: sortear 1 ou mais números em uma faixa,
 * com opção de não repetir e registro em localStorage.
 */

(function () {
    'use strict';

    // ===== STORAGE KEY =====
    const STORAGE_KEY = 'escolaDL_sorteador_historico';

    // ===== STATE =====
    let quantity = 1;
    let history = loadHistory();

    // ===== DOM REFS =====
    const numMin       = document.getElementById('numMin');
    const numMax       = document.getElementById('numMax');
    const btnQtyMinus  = document.getElementById('btnQtyMinus');
    const btnQtyPlus   = document.getElementById('btnQtyPlus');
    const qtyDisplay   = document.getElementById('qtyDisplay');
    const noRepeat     = document.getElementById('noRepeat');
    const btnSortear   = document.getElementById('btnSortear');
    const resultArea   = document.getElementById('resultArea');
    const resultEmpty  = document.getElementById('resultEmpty');
    const resultNumbers = document.getElementById('resultNumbers');
    const historyList  = document.getElementById('historyList');
    const historyEmpty = document.getElementById('historyEmpty');
    const btnLimpar    = document.getElementById('btnLimpar');
    const warningMsg   = document.getElementById('warningMsg');

    // ===== INIT =====
    renderHistory();

    // ===== QUANTITY CONTROLS =====
    btnQtyMinus.addEventListener('click', () => {
        if (quantity > 1) {
            quantity--;
            qtyDisplay.textContent = quantity;
        }
    });

    btnQtyPlus.addEventListener('click', () => {
        quantity++;
        qtyDisplay.textContent = quantity;
    });

    // ===== SORTEAR =====
    btnSortear.addEventListener('click', () => {
        const min = parseInt(numMin.value, 10);
        const max = parseInt(numMax.value, 10);
        const dontRepeat = noRepeat.checked;

        // Validação de faixa
        if (isNaN(min) || isNaN(max) || min > max) {
            showWarning('⚠️ O número mínimo deve ser menor ou igual ao máximo.');
            return;
        }

        // Faixa disponível
        const totalRange = max - min + 1;

        // Já sorteados nesta faixa (quando "não repetir" está ativo)
        const usedInRange = dontRepeat
            ? history
                .flatMap(entry => entry.numbers)
                .filter(n => n >= min && n <= max)
            : [];

        const available = totalRange - usedInRange.length;

        if (dontRepeat && available < quantity) {
            if (available === 0) {
                showWarning(`⚠️ Todos os ${totalRange} números desta faixa já foram sorteados. Limpe o histórico para sortear novamente.`);
            } else {
                showWarning(`⚠️ Só restam ${available} número(s) disponível(s) nesta faixa (${min}–${max}). Reduza a quantidade ou limpe o histórico.`);
            }
            return;
        }

        hideWarning();

        // Gerar números
        const drawn = drawNumbers(min, max, quantity, dontRepeat, usedInRange);

        // Salvar no histórico
        const entry = {
            id: Date.now(),
            min,
            max,
            numbers: drawn,
            repeated: drawn.filter(n => usedInRange.includes(n))
        };
        history.unshift(entry);
        saveHistory();

        // Exibir resultado
        displayResult(drawn);
        renderHistory();
    });

    // ===== LIMPAR HISTÓRICO =====
    btnLimpar.addEventListener('click', () => {
        if (history.length === 0) return;
        if (confirm('Deseja limpar todo o histórico de sorteios?')) {
            history = [];
            saveHistory();
            renderHistory();
            hideWarning();
        }
    });

    // ===== DRAW NUMBERS =====
    function drawNumbers(min, max, qty, dontRepeat, usedInRange) {
        const results = [];

        if (dontRepeat) {
            // Pool apenas com os disponíveis
            const pool = [];
            for (let i = min; i <= max; i++) {
                if (!usedInRange.includes(i)) pool.push(i);
            }
            shuffle(pool);
            for (let i = 0; i < qty && i < pool.length; i++) {
                results.push(pool[i]);
            }
        } else {
            // Pode repetir — sorteia livremente
            for (let i = 0; i < qty; i++) {
                results.push(randomInt(min, max));
            }
        }

        return results;
    }

    function randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    // ===== DISPLAY RESULT =====
    function displayResult(numbers) {
        resultEmpty.style.display = 'none';
        resultNumbers.style.display = 'flex';
        resultArea.classList.add('has-result');
        resultNumbers.innerHTML = '';

        numbers.forEach((n, idx) => {
            const span = document.createElement('span');
            span.className = 'result-number';
            span.textContent = n;
            span.style.animationDelay = `${idx * 0.1}s`;
            resultNumbers.appendChild(span);
        });
    }

    // ===== RENDER HISTORY =====
    function renderHistory() {
        if (history.length === 0) {
            historyEmpty.style.display = 'inline';
            historyList.innerHTML = '';
            historyList.appendChild(historyEmpty);
            return;
        }

        historyEmpty.style.display = 'none';
        historyList.innerHTML = '';

        history.forEach(entry => {
            const tag = document.createElement('span');
            const isRepeated = entry.repeated && entry.repeated.length > 0;
            tag.className = 'history-tag' + (isRepeated ? ' repeated' : '');

            const nums = entry.numbers.join(', ');
            const range = `(${entry.min}–${entry.max})`;
            tag.textContent = `${nums} ${range}`;
            tag.title = new Date(entry.id).toLocaleTimeString('pt-BR');

            historyList.appendChild(tag);
        });
    }

    // ===== WARNINGS =====
    function showWarning(msg) {
        warningMsg.textContent = msg;
        warningMsg.classList.add('visible');
    }

    function hideWarning() {
        warningMsg.textContent = '';
        warningMsg.classList.remove('visible');
    }

    // ===== LOCALSTORAGE =====
    function loadHistory() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    }

    function saveHistory() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
        } catch {
            // localStorage não disponível; continua sem persistência
        }
    }

})();
