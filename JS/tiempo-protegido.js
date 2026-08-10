(function () {
    // Reemplaza esta URL por la de tu propio deployment de Google Apps Script
    // (Extensiones > Apps Script > Implementar > Nueva implementación > Aplicación web).
    const SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyrX6pm9bHd82sn6r56m8Gjt3a9NLNJT75KYiencke7iEhDEdbWO9IPWPOo3MLXRACcbA/exec';

    const TOTAL_STEPS = 4;
    let currentStep = 1;
    let selectedRotation = '';
    const selectedDays = [];
    const blockByDay = {};

    const progressSteps = document.querySelectorAll('.progress-step');
    const stepSections = document.querySelectorAll('.step');
    const backBtn = document.getElementById('backBtn');
    const nextBtn = document.getElementById('nextBtn');
    const confirmBtn = document.getElementById('confirmBtn');
    const rotationSelect = document.getElementById('rotationSelect');
    const daysGrid = document.getElementById('daysGrid');
    const blocksList = document.getElementById('blocksList');
    const blocksEmptyHint = document.getElementById('blocksEmptyHint');
    const summaryRotation = document.getElementById('summaryRotation');
    const summary = document.getElementById('summary');
    const summaryEmptyHint = document.getElementById('summaryEmptyHint');
    const confirmResult = document.getElementById('confirmResult');

    function render() {
        progressSteps.forEach((el) => {
            const step = Number(el.dataset.step);
            el.classList.toggle('is-active', step === currentStep);
            el.classList.toggle('is-done', step < currentStep);
        });

        stepSections.forEach((el) => {
            el.classList.toggle('is-active', Number(el.dataset.step) === currentStep);
        });

        backBtn.disabled = currentStep === 1;
        nextBtn.hidden = currentStep === TOTAL_STEPS;
        confirmBtn.hidden = currentStep !== TOTAL_STEPS;

        if (currentStep === 1) {
            nextBtn.disabled = !selectedRotation;
        } else if (currentStep === 2) {
            nextBtn.disabled = selectedDays.length === 0;
        } else if (currentStep === 3) {
            renderBlocksStep();
            nextBtn.disabled = selectedDays.some((day) => !blockByDay[day]);
        } else {
            nextBtn.disabled = false;
        }

        if (currentStep === 4) {
            renderSummary();
        }
    }

    rotationSelect.addEventListener('change', () => {
        selectedRotation = rotationSelect.value;
        render();
    });

    // Una respuesta por rotación: deshabilita en el dropdown las rotaciones
    // que ya tienen una fila guardada en la Sheet.
    function markUsedRotations(usedRotations) {
        Array.from(rotationSelect.options).forEach((opt) => {
            if (opt.value && usedRotations.indexOf(opt.value) !== -1) {
                const label = opt.value;
                opt.setAttribute('value', label);
                opt.disabled = true;
                opt.textContent = label + ' (ya registrada)';
            }
        });
    }

    function loadUsedRotations() {
        if (SHEET_ENDPOINT.startsWith('REEMPLAZA_')) return;
        fetch(SHEET_ENDPOINT)
            .then((res) => res.json())
            .then((data) => markUsedRotations(data.usedRotations || []))
            .catch(() => {
                // Si no se puede consultar la Sheet, se deja el dropdown sin restricciones.
            });
    }

    function toggleDay(day, btn) {
        const index = selectedDays.indexOf(day);
        if (index === -1) {
            selectedDays.push(day);
            btn.classList.add('is-selected');
        } else {
            selectedDays.splice(index, 1);
            delete blockByDay[day];
            btn.classList.remove('is-selected');
        }
        render();
    }

    daysGrid.querySelectorAll('.day-btn').forEach((btn) => {
        btn.addEventListener('click', () => toggleDay(btn.dataset.day, btn));
    });

    function renderBlocksStep() {
        blocksList.innerHTML = '';
        blocksEmptyHint.style.display = selectedDays.length === 0 ? 'block' : 'none';

        selectedDays.forEach((day) => {
            const row = document.createElement('div');
            row.className = 'block-row';

            const label = document.createElement('span');
            label.className = 'block-day';
            label.textContent = day;
            row.appendChild(label);

            const options = document.createElement('div');
            options.className = 'block-options';

            ['AM', 'PM'].forEach((block) => {
                const optBtn = document.createElement('button');
                optBtn.type = 'button';
                optBtn.className = 'block-option';
                optBtn.textContent = block;
                if (blockByDay[day] === block) {
                    optBtn.classList.add('is-selected');
                }
                optBtn.addEventListener('click', () => {
                    blockByDay[day] = block;
                    render();
                });
                options.appendChild(optBtn);
            });

            row.appendChild(options);
            blocksList.appendChild(row);
        });
    }

    function renderSummary() {
        summaryRotation.textContent = 'Rotación: ' + selectedRotation;
        summary.innerHTML = '';
        const days = selectedDays.filter((day) => blockByDay[day]);
        summaryEmptyHint.style.display = days.length === 0 ? 'block' : 'none';

        days.forEach((day) => {
            const row = document.createElement('div');
            row.className = 'summary-row';
            row.innerHTML = `<span>${day}</span><span class="summary-block">${blockByDay[day]}</span>`;
            summary.appendChild(row);
        });
    }

    backBtn.addEventListener('click', () => {
        if (currentStep > 1) {
            currentStep -= 1;
            render();
        }
    });

    nextBtn.addEventListener('click', () => {
        if (currentStep < TOTAL_STEPS) {
            currentStep += 1;
            render();
        }
    });

    confirmBtn.addEventListener('click', () => {
        const payload = {
            rotation: selectedRotation,
            blocks: selectedDays
                .filter((day) => blockByDay[day])
                .map((day) => ({ day: day, block: blockByDay[day] }))
        };

        confirmResult.style.display = 'block';
        confirmResult.classList.remove('is-error');

        if (SHEET_ENDPOINT.startsWith('REEMPLAZA_')) {
            confirmResult.classList.add('is-error');
            confirmResult.textContent = 'Falta conectar la Google Sheet: reemplaza SHEET_ENDPOINT en JS/tiempo-protegido.js con la URL de tu Apps Script.';
            return;
        }

        confirmBtn.disabled = true;
        confirmResult.textContent = 'Guardando…';

        // mode: 'no-cors' evita el preflight que Apps Script no maneja, pero
        // como consecuencia la respuesta llega opaca: no podemos leer si el
        // backend la rechazó por duplicada. Por eso el dropdown ya bloquea
        // rotaciones repetidas de antemano (ver loadUsedRotations).
        fetch(SHEET_ENDPOINT, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify(payload)
        })
            .then(() => {
                confirmResult.textContent = '✓ Tiempo Protegido guardado para ' + selectedRotation + '.';
            })
            .catch(() => {
                confirmBtn.disabled = false;
                confirmResult.classList.add('is-error');
                confirmResult.textContent = 'No se pudo guardar. Revisa tu conexión e intenta de nuevo.';
            });
    });

    loadUsedRotations();
    render();
})();
