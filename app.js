import TimeApiRepository from './infrastructure/timeApiRepository.js';
import TimeService from './application/timeService.js';
import TimePresenter from './ui/timePresenter.js';
const repository = new TimeApiRepository();

const timeService = new TimeService(repository);

const form = document.getElementById('cityForm');
const input = document.getElementById('cityInput');
const resultSection = document.getElementById('weatherResult');
const statusMessage = document.getElementById('statusMessage');

const presenter = new TimePresenter(timeService, form, input, resultSection, statusMessage);

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registrado con éxito:', registration);
            })
            .catch(error => {
                console.log('Fallo el registro del Service Worker:', error);
            });
    });
}