//канвас
const c = document.querySelector('canvas');
const ctx = c.getContext('2d');

c.width = 1100;
c.height = 400;

//переменные
let keys = {}
let fps = 0;

/*html элементы*/

const checkbox = document.querySelector('#start');
const mcheckbox = document.querySelector('#music');

const htstart = document.querySelector('#btnstart');
const htstartimg = document.querySelector('#btnstart > img');
const htstarttext = document.querySelector('#btnstart > p.text');

const htstars = document.querySelector('#stars > p.text');
const htoil = document.querySelector('#oil > p.text');
const httimer = document.querySelector('#timer > p.text');

const htheadphone = document.querySelector('#headphone > img');
const htdecimals = document.querySelector('#decimals');

const htredirect = document.querySelector('#redirect');

htdecimals.addEventListener('click', () => htredirect.click());
htstart.addEventListener('click', () => checkbox.click());
htheadphone.addEventListener('click', () => mcheckbox.click());

//игровые переменные
let assets = {};
let data = {
    ship: { x: 50, y: 50, w: 64, h: 64 }
};
let timer = 0;

let barrels = [];
let cloudsFar = [];
let cloudsNear = [];
let birds = [];
let stars = [];

let oil = 10;
let sstars = 0;

//звуки или песни
const soundBackground = new Audio('/sounds/background.mp3');
const soundFinish = new Audio('/sounds/finish.mp3');
const soundHit = new Audio('/sounds/hit.mp3');
const soundStar = new Audio('/sounds/star.mp3');

//функции
const format = s => {
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
};

onkeydown = e => keys[e.key] = true;
onkeyup = e => keys[e.key] = false;

const collide = (a, b) => {
    try {
        return a.x < b.x + b.w &&
            a.x + a.w > b.x &&
            a.y < b.y + b.h &&
            a.y + a.h > b.y;
    } catch {};
};

//пресеты
const imgShip = new Image();
imgShip.src = '/assets/ship.png';

const imgOil = new Image();
imgOil.src = '/assets/oil.png';

const imgCloud = new Image();
imgCloud.src = '/assets/cloud.png';

const imgBird = new Image();
imgBird.src = '/assets/bird.png';

const imgStar = new Image();
imgStar.src = '/assets/star.png';

//хендлеры
const barrelHandler = () => {
    oil = 10;
};

const birdHandler = () => {
    if (mcheckbox.checked) soundBackground.pause();
    die();
};

const die = () => {
    checkbox.click();
    htstarttext.innerHTML = 'Заного';
    httimer.innerHTML = '00:00';
    htoil.innerHTML = 10;
    htstars.innerHTML = 0;
    cloudsFar = [];
    cloudsNear = [];
    barrels = [];
    birds = [];
    stars = [];
    data.ship.x = 50;
    data.ship.y = 50;

    fetch('/die', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timer, stars: sstars })
    });

    timer = 0;
    oil = 10;
    sstars = 0;
};

const starHandler = () => {
    sstars++;
    htstars.innerHTML = sstars;
};

setInterval(() => {
    if (checkbox.checked) {
        httimer.innerHTML = format(timer++);

        oil--;
        htoil.innerHTML = oil;

        if (oil < 1) {
            die();
        };
    };
}, 1000);

if (mcheckbox.checked) soundBackground.play();

checkbox.addEventListener('change', () => {
    checkbox.checked ? (
        htstartimg.src = '/assets/icons/pause.svg',
        htstarttext.innerHTML = 'Пауза',
        !mcheckbox.checked && soundBackground.play()
    ) : (
        htstartimg.src = '/assets/icons/play.svg',
        htstarttext.innerHTML = 'Играть',
        !mcheckbox.checked && soundBackground.pause()
    );
});

mcheckbox.addEventListener('change', () => {
    mcheckbox.checked ? (
        htheadphone.src = '/icons/headphone.svg',
        checkbox.checked && soundBackground.pause()
    ) : (
        htheadphone.src = '/icons/headphone-off.svg',
        checkbox.checked && soundBackground.play()
    );
});

//фрейм цикл
const frame = () => {
    if (!checkbox.checked) return requestAnimationFrame(frame);

    //спавним каждого раз по рандому
    if (Math.random() < 0.015) barrels.push({ x: Math.random() * c.width, y: -20, w: 48, h: 48 });

    const cloudSpeed = Math.floor(Math.random() * 1.5) + 1;

    const farSize = Math.floor(Math.random() * 22) + 30;
    if (Math.random() < 0.01) cloudsFar.push({ x: c.width + 20, y: Math.random() * c.height, w: farSize, h: farSize, op: 1 - (Math.random() / 1.5), sp: cloudSpeed / 2 } );

    const nearSize = Math.floor(Math.random() * 5) + 47;
    if (Math.random() < 0.009) cloudsNear.push({ x: c.width + 20, y: Math.random() * c.height, w: nearSize, h: nearSize, sp: cloudSpeed });

    const birdSize = Math.floor(Math.random() * 10) + 42;
    if (Math.random() < 0.01) birds.push({ x: c.width + 20, y: Math.random() * c.height, w: birdSize, h: birdSize });

    if (Math.random() < 0.008) stars.push({ x: Math.random() * c.width, y: -20, w: 48, h: 48 });

    //ставим скоротушки
    const ship = data.ship;
    
    //стрелочки - вождение кораблика
    if (checkbox.checked) {
        ship.x += keys.ArrowRight ? 3 : keys.ArrowLeft ? -3 : 0;
        ship.y += keys.ArrowDown  ? 3 : keys.ArrowUp   ? -3 : 0;
    };

    //не дать выйти за канвас
    ship.x = ship.x < 0 ? 0 : ship.x + ship.w > c.width  ? c.width  - ship.w : ship.x
    ship.y = ship.y < 0 ? 0 : ship.y + ship.h > c.height ? c.height - ship.h : ship.y

    //стереть
    ctx.clearRect(0, 0, c.width, c.height)

    //рисуем дальние облака
    for (const elem of cloudsFar) {
        if (imgCloud.complete) {
            elem.x -= elem.sp
            ctx.globalAlpha = elem.op;
            ctx.drawImage(imgCloud, elem.x, elem.y, elem.w, elem.h);
            ctx.globalAlpha = 1.0;
        };
    };

    //прорисовка кораблика
    if (imgShip.complete) {
        ctx.save();
        ctx.translate(ship.x + ship.w / 2, ship.y + ship.h / 2);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(imgShip, -ship.w / 2, -ship.h / 2, ship.w, ship.h);
        ctx.restore();
    };

    //проверяем коллизию бочек и рисуем бочки
    for (let i = barrels.length - 1; i >= 0; i--) {
        const barrel = barrels[i];

        if (collide(ship, barrel)) {
            barrelHandler(barrel);
            barrels.splice(i, 1);
        };
    };

    for (const elem of barrels) {
        if (imgOil.complete) {
            elem.y += 1
            ctx.drawImage(imgOil, elem.x, elem.y, elem.w, elem.h);
        };
    };

    //проверяем коллизию звезд и рисуем звезды
    for (let i = stars.length - 1; i >= 0; i--) {
        const star = stars[i];

        if (collide(ship, star)) {
            starHandler(star);
            stars.splice(i, 1);
        };
    };

    for (const star of stars) {
        if (imgStar.complete) {
            star.y += 1
            ctx.drawImage(imgStar, star.x, star.y, star.w, star.h);
        };
    };
    
    //проверяем коллизию птиц и рисуем птичек
    for (let i = birds.length - 1; i >= 0; i--) {
        const bird = birds[i];

        if (collide(ship, bird)) {
            birdHandler(bird);
            birds.splice(i, 1);
        };
    };

    for (const bird of birds) {
        if (imgBird.complete) {
            bird.x -= 1.7;
            ctx.save();
            ctx.translate(bird.x + bird.w / 2, bird.y + bird.h / 2);
            ctx.scale(-1, 1);
            ctx.drawImage(imgBird, -bird.w / 2, -bird.h / 2, bird.w, bird.h);
            ctx.restore();
        };
    };

    //рисуем близкие облака
    for (const elem of cloudsNear) {
        if (imgOil.complete) {
            elem.x -= 2;
            ctx.drawImage(imgCloud, elem.x, elem.y, elem.w, elem.h);
        };
    };

    //fps для себя
    ctx.font = "12px Arial";
    ctx.fillStyle = "white";

    ctx.globalAlpha = 0.2;
    ctx.fillText(`fps: ${fps}`, 10, 22);
    ctx.globalAlpha = 1;

    fps++;
    setTimeout(() => fps--, 1000);;
    requestAnimationFrame(frame);
};

frame();
