(function () {
    const TOTAL_STEPS = 4;
    let currentStep = 1;
    const selectedDays = [];
    const blockByDay = {};

    const progressSteps = document.querySelectorAll('.progress-step');
    const stepSections = document.querySelectorAll('.step');
    const backBtn = document.getElementById('backBtn');
    const nextBtn = document.getElementById('nextBtn');
    const confirmBtn = document.getElementById('confirmBtn');
    const daysGrid = document.getElementById('daysGrid');
    const blocksList = document.getElementById('blocksList');
    const blocksEmptyHint = document.getElementById('blocksEmptyHint');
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

        if (currentStep === 2) {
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
        confirmResult.style.display = 'block';
        confirmResult.textContent = '✓ Tiempo Protegido registrado para la rotación (mock). El guardado y envío real todavía están por definir.';
        confirmBtn.disabled = true;
    });

    render();
})();
