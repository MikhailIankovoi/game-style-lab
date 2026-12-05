import { styles } from './data.js';
import { populateCards } from './common.js';

function initCatalog() {
    const container = document.querySelector('#style-cards');
    const query = document.querySelector('#search');
    const category = document.querySelector('#category');
    const count = document.querySelector('#result-count');

    function update() {
        const searchText = query.value.trim().toLowerCase();
        const list = styles.filter(style => {
            const matchesCategory = category.value === 'all' || style.group === category.value;
            const description = [style.name, style.ru, style.category, style.description, style.genres,
                style.advantages, style.limitations, style.recommendation,
                ...style.examples.map(example => `${example.name} ${example.note}`)].join(' ').toLowerCase();
            return matchesCategory && description.includes(searchText);
        });
        populateCards(container, list, true);
        count.textContent = `Найдено стилей: ${list.length}`;
        document.querySelector('#no-results').hidden = list.length !== 0;
    }
    query.addEventListener('input', update);
    category.addEventListener('change', update);
    update();
}

initCatalog();
