import { paletteColorNames } from './data.js';

function fileName(name) {
    // Сохраняем русские названия, заменяем недопустимые для имени файла символы.
    const clean = name.trim().slice(0, 80).replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').replace(/[. ]+$/g, '');
    const base = clean || 'game-style-lab';
    return /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(base) ? `_${base}` : base;
}

function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    // Даём браузеру начать скачивание, затем освобождаем временный URL.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadScene(canvas, name = '') {
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Не удалось создать PNG. Повторите попытку.');
    downloadBlob(blob, `${fileName(name)}.png`);
}

export function downloadPalette(colors, name = '') {
    const text = paletteColorNames.map((label, index) => `${label}: ${colors[index].toUpperCase()}`).join('\r\n');
    // BOM помогает текстовым редакторам распознать UTF-8 с русскими названиями.
    const blob = new Blob(['\uFEFF', text, '\r\n'], { type: 'text/plain;charset=utf-8' });
    downloadBlob(blob, `${fileName(name)}-palette.txt`);
}

export async function copyHexCodes(colors) {
    try {
        await navigator.clipboard.writeText(colors.map(color => color.toUpperCase()).join('\n'));
    } catch {
        throw new Error('Не удалось скопировать HEX-коды. Разрешите доступ к буферу обмена или скачайте палитру (TXT).');
    }
}

// Общая обработка кнопок конструктора и обеих сцен сравнения.
export function bindExportButton(button, status, action, message) {
    button.addEventListener('click', async () => {
        button.disabled = true;
        status.textContent = '';
        try {
            await action();
            status.textContent = message;
        } catch (error) {
            status.textContent = error.message || 'Не удалось выполнить экспорт. Повторите попытку.';
        } finally {
            button.disabled = false;
        }
    });
}
