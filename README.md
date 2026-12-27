# Tear Off 2026

A New Year's quiz about 2026 for one shared screen and up to eight teams. Two question sets, each with five categories, 25 clues and a final question.

It is plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser, or serve the folder with GitHub Pages (deploy from branch, root folder).

## How to play

1. One person hosts. Add the teams, choose a question set and start. After a game, the next one switches to a set you have not played.
2. The highlighted team picks a page. The host reads the clue and teams answer out loud, ideally as a question ("What is…?").
3. The host marks teams right or wrong. Right adds the page's points, wrong takes them away. The team that got it right picks next.
4. Red-letter days are hidden pages where one team plays alone and bets its own points.
5. For the final question, each team writes a bet and an answer on paper. The host enters them after the answer is shown.

A team can always bet up to 500 points, even with less than that on the board.

Made a mistake? Open a torn-off page again to change who got it, or click a team to edit its name and points. The game is saved in the browser, so a refresh does not lose it.

| Key | Action |
| --- | --- |
| Space | Show the answer |
| 1–8 | Mark that team right |
| Shift + 1–8 | Mark that team wrong |
| Esc | Back to the board |

## Phone remote

The host can run the whole quiz from another device: open pages, read the answer before anyone else sees it, show it on the main screen and mark teams.

1. Open the game from its web address (GitHub Pages), not from a file on your computer.
2. Choose **Connect a phone** and scan the code.

New phones can join only while the code is on screen. A phone that has joined reconnects by itself, also after a refresh. Reopen the connect window and choose **Disconnect phones** to remove them all.

Messages go over a WebRTC data channel (`link.js`). Browser port messages (`postMessage`, `MessagePort`) cannot reach another device. Both devices need internet, because PeerJS's free public server introduces them to each other. If a phone does not connect, put both devices on the same Wi-Fi and avoid guest networks. To use your own PeerServer, see the top of `link.js`.

The main screen owns the game. The remote draws the state it receives (`{type: "state"}`) and sends commands (`{type: "cmd"}`).

## Dark mode

Press **Dark mode** on the start screen, on the board or at the bottom of the phone remote. Until then, each device follows its own system setting. The choice is remembered per device. Colors are at the top of `style.css`.

## Changing the questions

Everything is in `questions.js`. It contains the answers, so do not open it if you want to play. To add another set, add an entry to `sets`. Each clue has a link to its source, which also appears in the game after the answer.

## Third-party files

- Archivo, SIL Open Font License (`fonts/OFL.txt`)
- PeerJS 1.5.5, MIT (`vendor/peerjs-LICENSE.txt`)
- qrcode-generator 2.0.4 by Kazuhiko Arase, MIT (`vendor/qrcode.js`)
