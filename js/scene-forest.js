import { mix, polygon, ellipse, line, rect, pixelRect, stepped, roundedPolygon } from './scene-drawing.js';

const WIDTH = 960;
// Опорные точки общие для всех стилей: меняется рисунок, а не композиция.
const mountainRidge = [[0, 218], [96, 138], [182, 232], [312, 78], [455, 244], [568, 153], [663, 238], [811, 140], [960, 248]];
const hillRidge = [[0, 275], [85, 250], [195, 310], [295, 262], [410, 321], [515, 234], [620, 310], [736, 265], [840, 315], [960, 258]];
const trees = [[55, 408, 1.2], [130, 408, .8], [228, 398, .63], [697, 416, .76], [830, 398, 1.1], [931, 398, 1.45]];
const platforms = [[0, 408, 180], [180, 398, 115], [295, 421, 115], [410, 400, 164], [574, 416, 146], [720, 398, 240]];
const groundOutline = [[0, 408], [180, 408], [180, 398], [295, 398], [295, 421], [410, 421], [410, 400], [574, 400], [574, 416], [720, 416], [720, 398], [960, 398], [960, 540], [0, 540]];


export function drawForest(ctx, settings, theme) {
    drawMountains(ctx, settings, theme);
    drawDistantForest(ctx, settings, theme);
    drawTrees(ctx, settings, theme);
    drawGround(ctx, settings, theme);
}

function drawMountains(ctx, settings, theme) {
    const pixel = settings.style === 'pixel';
    const cartoon = settings.style === 'cartoon';
    const minimal = settings.style === 'minimal';
    const ridge = minimal ? [[0, 248], [96, 138], [182, 232], [312, 78], [520, 300], [811, 140], [960, 248]] : mountainRidge;
    const shape = [...ridge, [WIDTH, 430], [0, 430]];
    if (cartoon) roundedPolygon(ctx, shape, theme.far, mix(theme.middle, theme.dark, .2), 35);
    else polygon(ctx, pixel ? stepped(shape) : shape, theme.far);
    for (const [x, y, size] of [[96, 138, 80], [312, 78, 150], [811, 140, 125]]) {
        const face = [[x, y + (cartoon ? 8 : 0)], [x + size, y + size * 1.08], [x + size * .22, y + size * .95]];
        const shadow = mix(theme.far, theme.hill, .48);
        if (cartoon) roundedPolygon(ctx, face, shadow, null, 10);
        else polygon(ctx, pixel ? stepped(face) : face, shadow);
        if (minimal || settings.style === 'silhouette') continue;
        const snow = [[x, y + (cartoon ? 8 : 0)], [x + size * .34, y + size * .38], [x + size * .12, y + size * .28], [x - size * .05, y + size * .4], [x - size * .25, y + size * .32]];
        if (cartoon) roundedPolygon(ctx, snow, '#f5efcf', null, 8);
        else polygon(ctx, stepped(snow), '#e2e3bf');
    }
    const hills = [...(minimal ? [[0, 300], [190, 290], [515, 234], [735, 300], [960, 258]] : hillRidge), [WIDTH, 440], [0, 440]];
    if (cartoon) roundedPolygon(ctx, hills, theme.hill, null, 75);
    else polygon(ctx, pixel ? stepped(hills) : hills, theme.hill);
}

function drawDistantForest(ctx, settings, theme) {
    if (settings.style === 'minimal') return;
    const pixel = settings.style === 'pixel';
    // Два лесных плана оставляют просвет вокруг персонажа.
    for (const [count, base, color, height] of [[30, 354, mix(theme.hill, theme.forest, .5), 58], [24, 389, theme.forest, 74]]) {
        for (let i = 0; i < count; i++) {
            const x = i * WIDTH / (count - 1);
            const valley = Math.max(0, 1 - Math.abs(x - 485) / 260);
            const y = base + valley * 25;
            const h = height + (i * 19 % 35) - valley * 32;
            if (settings.style === 'cartoon') {
                rect(ctx, x - 2, y - h * .3, 4, h * .3, color);
                ellipse(ctx, x, y - h * .5, 19 + i % 3 * 3, h * .5, color);
            } else {
                const points = [[x - 21, y], [x - 13, y - h * .43], [x - 17, y - h * .43], [x - 7, y - h * .72], [x - 11, y - h * .72], [x, y - h], [x + 11, y - h * .72], [x + 7, y - h * .72], [x + 17, y - h * .43], [x + 13, y - h * .43], [x + 21, y]];
                polygon(ctx, pixel ? stepped(points) : points, color);
            }
        }
    }
}

function drawTrees(ctx, settings, theme) {
    for (const [x, y, size] of trees) {
        if (settings.style === 'pixel') {
            drawPixelTree(ctx, x, y, size, theme);
            continue;
        }
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(size, size);
        if (settings.style === 'cartoon') drawCartoonTree(ctx, theme);
        else if (settings.style === 'minimal') {
            rect(ctx, -4, -85, 8, 85, theme.tree);
            polygon(ctx, [[0, -153], [-37, -54], [37, -54]], theme.tree);
            polygon(ctx, [[0, -153], [0, -54], [37, -54]], theme.shade);
        } else drawSilhouetteTree(ctx, theme);
        ctx.restore();
    }
}

function drawPixelTree(ctx, x, y, size, theme) {
    pixelRect(ctx, x - 7 * size, y - 118 * size, 15 * size, 118 * size, theme.bark);
    pixelRect(ctx, x + 2 * size, y - 68 * size, 3, 62 * size, theme.soilLight);
    for (let tier = 0; tier < 4; tier++) {
        const top = y + (-157 + tier * 28) * size;
        const half = (23 + tier * 9) * size;
        const crown = [[x, top], [x + half, top + 55 * size], [x + half * .5, top + 51 * size], [x + half * .7, top + 63 * size], [x - half, top + 63 * size]];
        polygon(ctx, stepped(crown), theme.tree);
        polygon(ctx, stepped([[x, top + 6 * size], [x, top + 46 * size], [x - half * .8, top + 54 * size]]), theme.shade);
        pixelRect(ctx, x - half * .5, top + 40 * size, half * .6, 3, theme.middle);
        for (let j = 0; j < 3; j++) {
            pixelRect(ctx, x + (j - 1) * half * .45, top + (48 + j % 2 * 6) * size, 6 * size, 3, theme.shade);
        }
    }
    pixelRect(ctx, x - 13 * size, y - 3, 30 * size, 6, theme.bark);
}

function drawCartoonTree(ctx, theme) {
    const outline = mix(theme.dark, '#152d30', .35);
    roundedPolygon(ctx, [[-12, 0], [-7, -115], [8, -115], [11, -10], [22, 0]], theme.bark, outline, 6);
    line(ctx, [[0, -44], [-26, -85]], theme.bark, 13);
    line(ctx, [[2, -62], [26, -99]], theme.bark, 12);
    ctx.beginPath();
    ctx.moveTo(-41, -66);
    ctx.bezierCurveTo(-75, -69, -71, -111, -48, -119);
    ctx.bezierCurveTo(-64, -154, -23, -175, -2, -157);
    ctx.bezierCurveTo(24, -186, 62, -157, 48, -132);
    ctx.bezierCurveTo(82, -116, 65, -77, 43, -79);
    ctx.bezierCurveTo(35, -53, 5, -58, 0, -73);
    ctx.bezierCurveTo(-10, -56, -33, -52, -41, -66);
    ctx.fillStyle = theme.tree;
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.stroke();
    ellipse(ctx, -21, -128, 29, 27, theme.shade);
    ellipse(ctx, 13, -137, 27, 25, theme.middle);
    ellipse(ctx, 35, -106, 18, 17, theme.shade);
    line(ctx, [[-2, -10], [-2, -43], [6, -55]], theme.soilLight, 3);
    for (const [x, y] of [[-25, -138], [10, -148], [28, -115], [-39, -103]]) {
        ellipse(ctx, x, y, 7, 3, mix(theme.middle, theme.light, .6));
    }
}

function drawSilhouetteTree(ctx, theme) {
    polygon(ctx, [[-13, 2], [-6, -71], [-12, -104], [-3, -167], [5, -117], [3, -76], [10, -4], [23, 3]], theme.tree);
    for (let tier = 0; tier < 5; tier++) {
        const y = -153 + tier * 23;
        const spread = 16 + tier * 8;
        polygon(ctx, [[0, y - 17], [-spread * .5, y + 5], [-spread, y + 16], [-spread * .55, y + 13], [-spread - 7, y + 25], [-6, y + 14], [0, y + 23], [spread + 4, y + 22], [spread * .6, y + 11], [spread, y + 13]], theme.tree);
        line(ctx, [[-3, y + 18], [-spread, y + 24], [-spread - 8, y + 19]], theme.tree, 3);
    }
    line(ctx, [[2, -61], [31, -76], [44, -93]], theme.tree, 5);
    line(ctx, [[31, -76], [46, -73]], theme.tree, 3);
    polygon(ctx, [[-2, -8], [-28, 4], [-8, 1], [5, -4], [32, 5], [14, -5]], theme.tree);
}

function groundHeight(x) {
    return platforms.find(([start, , width]) => x >= start && x < start + width)?.[1] ?? 398;
}

function drawGround(ctx, settings, theme) {
    const pixel = settings.style === 'pixel';
    const cartoon = settings.style === 'cartoon';
    if (cartoon) roundedPolygon(ctx, groundOutline, theme.soil, theme.tree, 8);
    else polygon(ctx, pixel ? stepped(groundOutline) : groundOutline, theme.soil);
    if (settings.style === 'minimal') {
        for (const [x, y, width] of platforms) rect(ctx, x, y, width, 9, theme.tree);
        return;
    }
    ctx.save();
    ctx.clip();
    if (pixel || cartoon) {
        for (let layer = 0; layer < 3; layer++) {
            const y = 449 + layer * 36;
            const band = [[0, y], [140, y - 8], [320, y + 9], [520, y - 5], [750, y + 7], [960, y - 7], [960, y + 20], [0, y + 20]];
            if (pixel) polygon(ctx, stepped(band), layer % 2 ? theme.soilLight : mix(theme.soil, theme.ink, .25));
            else roundedPolygon(ctx, band, mix(theme.soil, theme.soilLight, layer % 2 ? .4 : .2), null, 35);
        }
        for (let i = 0; i < 72; i++) {
            const x = (i * 73 + 17) % 956;
            const y = 435 + (i * 37 % 103);
            const color = i % 3 ? mix(theme.soil, theme.soilLight, .5) : mix(theme.soil, theme.ink, .35);
            if (pixel) pixelRect(ctx, x, y, 3 + i % 3 * 3, 3, color);
            else ellipse(ctx, x, y, 2 + i % 4, 1.5, color);
        }
    }
    ctx.restore();
    for (const [x, y, width] of platforms) {
        if (pixel) {
            pixelRect(ctx, x, y, width, 9, theme.tree);
            pixelRect(ctx, x, y + 9, width, 6, theme.shade);
            for (let dx = 3; dx < width - 3; dx += 12) {
                pixelRect(ctx, x + dx, y - (dx % 4 + 1) * 3, 3, 9, theme.tree);
                pixelRect(ctx, x + dx + 3, y + 12, 6, dx % 3 * 3 + 3, theme.shade);
                pixelRect(ctx, x + dx, y + 3, 3, 3, theme.middle);
            }
        } else if (cartoon) {
            line(ctx, [[x + 5, y + 3], [x + width - 5, y + 3]], theme.tree, 12);
            line(ctx, [[x + 8, y], [x + width - 8, y]], theme.middle, 4);
        }
    }
    drawGroundPlants(ctx, settings, theme);
}

function drawGroundPlants(ctx, settings, theme) {
    for (const x of [25, 157, 267, 365, 628, 754, 882]) {
        const y = groundHeight(x);
        if (settings.style === 'pixel') {
            polygon(ctx, stepped([[x - 15, y], [x - 18, y - 9], [x - 3, y - 6], [x, y - 21], [x + 6, y - 6], [x + 18, y - 12], [x + 12, y]]), theme.tree);
            pixelRect(ctx, x - 9, y - 6, 6, 3, theme.middle);
            if (x % 2) pixelRect(ctx, x + 18, y - 6, 6, 6, theme.accent);
        } else if (settings.style === 'cartoon') {
            for (const [dx, dy, tilt] of [[-12, -8, -.5], [0, -12, .2], [12, -7, .7]]) {
                ctx.save();
                ctx.translate(x + dx, y + dy);
                ctx.rotate(tilt);
                ellipse(ctx, 0, 0, 7, 13, theme.shade);
                ctx.restore();
            }
            if (x % 2) {
                rect(ctx, x + 20, y - 14, 4, 14, '#e9d7af');
                ellipse(ctx, x + 22, y - 15, 10, 6, theme.accent);
                ellipse(ctx, x + 25, y - 17, 2, 1.5, '#fff2d4');
            }
        } else {
            for (let j = -2; j <= 2; j++) {
                line(ctx, [[x, y + 2], [x + j * 7, y - 15 - (2 - Math.abs(j)) * 6]], theme.tree, 2);
            }
        }
    }
    if (settings.style === 'silhouette') return;
    for (const [x, size] of [[325, 1], [594, .65], [787, .8]]) {
        const y = groundHeight(x);
        const rock = [[x - 18 * size, y], [x - 13 * size, y - 12 * size], [x + 5 * size, y - 18 * size], [x + 21 * size, y - 8 * size], [x + 22 * size, y]];
        if (settings.style === 'pixel') {
            polygon(ctx, stepped(rock), theme.shade);
            pixelRect(ctx, x - 6 * size, y - 12 * size, 9 * size, 3, theme.light);
        } else {
            roundedPolygon(ctx, rock, theme.shade, theme.tree, 6);
            line(ctx, [[x - 7 * size, y - 11 * size], [x + 3 * size, y - 14 * size]], theme.light, 2);
        }
    }
}
