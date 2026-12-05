import { styles, defaults } from './data.js';
import { drawScene } from './scene.js';
import { populateCards } from './common.js';

function initHome() {
    drawScene(document.querySelector('#hero-scene'), {
        ...defaults,
        style: 'pixel',
        lighting: 'sunset',
        palette: 'fantasy'
    });
    populateCards(document.querySelector('#style-cards'), styles, false);
}

initHome();
