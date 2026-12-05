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
    if (full) {
        body.append(
            createElement('p', '', style.description),
            createElement('p', 'help', `Примеры игр: ${style.examples}`)
        );
    }
    const linkText = full ? 'Открыть в конструкторе' : 'Попробовать →';
    body.append(createLink(linkText, `editor.html?style=${style.id}`, 'text-link'));
    card.append(canvas, body);
    return card;
}

export function populateCards(container, list, full) {
    container.replaceChildren(...list.map(s => buildStyleCard(s, full)));
}
