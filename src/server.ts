import express, { NextFunction, Request, Response } from 'express';
import { readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import cookies from "cookie-parser";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const r = (p: string) => readFileSync(join(__dirname, '../', p), 'utf8');
const w = (p: string, d: any) => writeFileSync(join(__dirname, '../', p), d);

const json = (c: (json: any) => any, r_: boolean = false, p: string = 'database.json') => {
    const json = JSON.parse(r(p));

    if (r_) return c(json);
    else w(p, JSON.stringify(c(json), undefined, 4));
};

const app = express();

app.use(express.json());
app.use(cookies(process.env.secret));

const middleware = (req: Request, res: Response, next: NextFunction) => {
    if (!['/login', '/register'].includes(req.path)) {
        if (!req.cookies.username) {
            res.status(401).redirect('/login');
        } else {
            res.status(200);
            next();
        };
    } else {
        if (req.cookies.username) {
            res.status(200).redirect('/game');
        } else {
            res.status(200);
            next();
        };
    };
};

//--- POST ---

//login
app.post('/login', (req, res) => {
    json((json) => {
        const user = json.users.find((u: any) => u.username === req.body.username);

        if (!user) {
            json.users.push({
                "username": req.body.username,
                "rating": {
                    "stars": 0,
                    "time": 0
                }
            });
        };

        return json;
    });

    res.cookie('username', req.body.username, { httpOnly: true }).json({ 'ok': true });
});

//data
app.post('/data', (req, res) => {
    const username = req.cookies.username ?? req.body.username;
    let user = '0'

    json((json) => {
        const user_ = json.users.find((u: any) => u.username === username);
        if (user_) user = user_;
        else return res.status(404).json({ 'ok': false });
    }, true);

    res.status(200).json({ 'ok': true, user });
});

//die (когда умер и прогресс сохраняется)
app.post('/die', (req, res) => {
    const { timer, stars } = req.body;

    if (req.cookies.username) {
        json((json) => {
            const user = json.users.find((u: any) => u.username === req.cookies.username);

            user.rating.stars < stars && (user.rating.stars = stars);
            user.rating.time < timer && (user.rating.time = timer);

            return json;
        });
    } else {
        res.status(404).send('404');
    };
});

//rate
app.post('/rate', (_, res) => {
    json((json) => {
        res.status(200).json({ 
            ok: true, 
            sorted: json.users.sort((a: any, b: any) => b.rating.time - a.rating.time)
        });
    }, true);
});

//Static
app.use(express.static(join(__dirname, '../public/')));

//--- GET ---

//main
app.get('/', (_, res) => res.sendFile(join(__dirname, '../public/index.html')));

//login
app.get('/login', middleware, (_, res) => res.sendFile(join(__dirname, '../public/pages/login.html')));

//game
app.get('/game', middleware, (_, res) => res.sendFile(join(__dirname, '../public/pages/game.html')));

//rating
app.get('/board', middleware, (_, res) => res.sendFile(join(__dirname, '../public/pages/board.html')));

//listening
app.listen(process.env.port, err => err ? console.error(err) : console.log(`Хост запущен: ${process.env.port}`));
