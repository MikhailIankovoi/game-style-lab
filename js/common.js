import { defaults } from './data.js';
import { drawScene } from './scene.js';

export function createElement(tag, className, text) {
    const node = document.createElement(tag);
    if (className) {
        node.className = className;
    }
    if (text !== undefined) {
        node.textContent = text;
    }
    return node;
}

export function createLink(text, href, className = 'button') {
    const anchor = createElement('a', className, text);
    anchor.href = href;
    return anchor;
}

export function fillSelect(select, items) {
    for (const [value, name] of items) {
        const option = createElement('option', '', name);
        option.value = value;
        select.append(option);
    }
}

function buildStyleCard(style, full) {
    const card = createElement('article', 'style-card');
    const canvas = createElement('canvas');
    canvas.setAttribute('aria-label', `Сцена в стиле ${style.name}`);
    canvas.setAttribute('role', 'img');
    drawScene(canvas, { ...defaults, style: style.id });
    const body = createElement('div', 'card-body');
    body.append(
        createElement('span', 'tag', style.category),
        createElement('h3', '', style.name),
        createElement('p', 'style-subtitle', style.ru)
    );
    if (!full) body.append(createElement('p', 'sample-description', style.description));
    if (full) {
        const facts = createElement('dl', 'style-facts');
        for (const [label, text] of [
            ['Особенности', style.description],
            ['Жанры', style.genres],
            ['Преимущества', style.advantages],
            ['Ограничения', style.limitations],
            ['Примеры игр', null],
            ['На практике', style.recommendation]
        ]) {
            const detail = createElement('dd');
            if (text !== null) detail.textContent = text;
            else {
                const examples = createElement('ul', 'style-examples');
                for (const example of style.examples) {
                    const item = createElement('li');
                    const link = createLink(example.name, example.url, 'example-link');
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    item.append(link, ` — ${example.note}.`);
                    examples.append(item);
                }
                detail.append(examples);
            }
            facts.append(createElement('dt', '', label), detail);
        }
        body.append(facts);
    }
    const linkText = full ? 'Открыть в конструкторе' : 'Попробовать →';
    body.append(createLink(linkText, `editor.html?style=${style.id}`, 'text-link'));
    card.append(canvas, body);
    return card;
}

export function populateCards(container, list, full) {
    container.replaceChildren(...list.map(s => buildStyleCard(s, full)));
}
