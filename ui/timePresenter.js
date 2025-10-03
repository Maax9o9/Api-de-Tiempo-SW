
class TimePresenter {
    constructor(timeService, form, input, resultSection, statusMessage) {
        this.timeService = timeService;
        this.form = form;
        this.input = input;
        this.resultSection = resultSection;
        this.statusMessage = statusMessage;

        this._tickInterval = null;
        this._currentTimestampMs = null; 
        this._currentTimezone = null;

        this.setupEventListeners();
        this.setupServiceWorkerListeners();
    }

    setupEventListeners() {
        this.form.addEventListener('submit', this.handleFormSubmit.bind(this));
    }

    setupServiceWorkerListeners() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.addEventListener('message', event => {
                const data = event.data;
                if (data.type === 'OFFLINE_MODE') {
                    if (this.statusMessage) this.statusMessage.innerHTML = `Estado: <span class="offline-mode">Offline</span>. Datos de ${data.region} obtenidos del **Cache**.`;
                } else if (data.type === 'ONLINE_MODE') {
                    if (this.statusMessage) this.statusMessage.innerHTML = 'Estado: Conectado. Datos obtenidos en línea y guardados en caché.';
                } else if (data.type === 'OFFLINE_FAIL') {
                    if (this.statusMessage) this.statusMessage.innerHTML = `Estado: <span class="offline-mode">Offline</span>. Fallo al buscar ${data.region} (no está en caché).`;
                }
            });
        }
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        const region = this.input.value.trim();
        if (!region) return;

        this.resultSection.innerHTML = '<p>Buscando el tiempo...</p>';
    if (this.statusMessage) this.statusMessage.innerHTML = 'Estado: Buscando datos...';

        try {
            const timeData = await this.timeService.fetchTime(region);
            
            this.displayResult(timeData);

        } catch (error) {
            console.error('Error en la Presentación:', error);
            this.resultSection.innerHTML = `<p class="offline-mode">Error: ${error.message}</p>`;
        }
    }

    displayResult(data) {
        this._clearTicker();

        try {
            if (data.timestamp) {
                this._currentTimestampMs = Number(data.timestamp) * 1000;
            } else {
                this._currentTimestampMs = Date.parse(data.datetime);
            }
        } catch (e) {
            this._currentTimestampMs = Date.now();
        }

        this._currentTimezone = data.timezone;

        const initialDate = new Date(this._currentTimestampMs);
        const initialTimeString = initialDate.toLocaleTimeString('es-ES', { timeZone: this._currentTimezone });
        const initialDateString = initialDate.toLocaleDateString('es-ES', { timeZone: this._currentTimezone, weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        this.resultSection.innerHTML = `
            <h2>Tiempo en ${data.timezone}</h2>
            <p><strong>Hora Actual:</strong> <span class="tp-time">${initialTimeString}</span></p>
            <p><strong>Fecha:</strong> <span class="tp-date">${initialDateString}</span></p>
            <p><strong>Día de la semana:</strong> <span class="tp-day">${data.dayOfWeek}</span></p>
        `;

        this._startTicker();
    }

    _updateDisplayFromTimestamp() {
        if (!this._currentTimestampMs || !this._currentTimezone) return;

        const now = new Date(this._currentTimestampMs);
        const timeString = now.toLocaleTimeString('es-ES', { timeZone: this._currentTimezone });
        const dateString = now.toLocaleDateString('es-ES', { timeZone: this._currentTimezone, weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        const timeEl = this.resultSection.querySelector('.tp-time');
        const dateEl = this.resultSection.querySelector('.tp-date');
        if (timeEl) timeEl.textContent = timeString;
        if (dateEl) dateEl.textContent = dateString;
    }

    _startTicker() {
        this._clearTicker();
        this._tickInterval = setInterval(() => {
            this._currentTimestampMs += 1000;
            this._updateDisplayFromTimestamp();
        }, 1000);
    }

    _clearTicker() {
        if (this._tickInterval) {
            clearInterval(this._tickInterval);
            this._tickInterval = null;
        }
    }
}

export default TimePresenter;