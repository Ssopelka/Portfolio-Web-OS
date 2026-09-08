/**
 * terminal.js
 * Эмулятор командной строки (окно «Терминал»).
 */

function initTerminal() {
    const input = document.getElementById('term-input');
    const output = document.getElementById('terminal-output');

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const cmd = input.value.trim().toLowerCase();
            const line = document.createElement('div');
            line.innerHTML = `<span class="text-blue-400">nikita@web-os:~$</span> <span>${input.value}</span>`;
            output.appendChild(line);

            let response = '';
            if (cmd === 'help') {
                response = currentLang === 'ru'
                    ? 'Доступные команды:\n  • help     - показать это сообщение\n  • about    - информация о разработчике\n  • projects - список проектов\n  • skills   - навыки и стек\n  • contact  - контактные данные\n  • theme    - смена темы (xp, dark, minimal)\n  • clear    - очистить консоль'
                    : 'Available commands:\n  • help     - show this message\n  • about    - developer information\n  • projects - list of projects\n  • skills   - skills & stack\n  • contact  - contact info\n  • theme    - change theme (xp, dark, minimal)\n  • clear    - clear output';
            } else if (cmd === 'about') {
                response = currentLang === 'ru' ? 'Ямбулатов Никита — Fullstack разработчик.' : 'Nikita Yambulatov — Fullstack Web Developer.';
            } else if (cmd === 'projects') {
                response = '1. Autopark SPb (React, Node.js) — https://autoparkspb.ru/';
            } else if (cmd === 'skills') {
                response = 'React, Node.js, JavaScript, TypeScript, Tailwind CSS, Express, Docker, Git';
            } else if (cmd === 'contact') {
                response = 'Telegram: @yambulotov\nGitHub: github.com/yambulotov';
            } else if (cmd.startsWith('theme ')) {
                const t = cmd.split(' ')[1];
                if (['xp', 'dark', 'minimal'].includes(t)) {
                    setTheme(t);
                    response = `Theme switched to: ${t}`;
                } else {
                    response = 'Usage: theme xp | dark | minimal';
                }
            } else if (cmd === 'clear') {
                output.innerHTML = '';
                input.value = '';
                return;
            } else if (cmd === '') {
                response = '';
            } else {
                response = `Command not found: '${cmd}'. Type 'help' for instructions.`;
            }

            if (response) {
                const respLine = document.createElement('div');
                respLine.className = 'text-slate-300 pl-2 whitespace-pre-wrap';
                respLine.innerText = response;
                output.appendChild(respLine);
            }

            input.value = '';
            const termBody = document.getElementById('terminal-body');
            termBody.scrollTop = termBody.scrollHeight;
        }
    });
}
