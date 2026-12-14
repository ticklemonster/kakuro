/**
 * play-Panel
 * 
 * Implement the logic for the play panel AND for running a game
 * The init() function runs automatically on import.
 */

'use strict';

import Settings from './settings-dialog.js';
import { getCombinations, validateEntry } from './kakuro-solve.js';
import { cell2indexrc, getDimensions, resetHints, updatePencilmarks } from './kakuro-utils.js';

export default { init, updateClueCombinations, toggleClueTipFor };

const playState = {
    pencilMode: false
};


function init(mypanel) {
    if (!mypanel) throw new Error('play-panel:init without DOM element');

    console.debug('init [Play Panel]');
    mypanel.innerHTML = `
                <div class="puzzleControlsInner">
                    <div class="toolbar" aria-label="Play controls">
                        <!--<button class="toolbar-item" id="undoBtn" title="Undo last action">↶</button>-->
                        <button class="toolbar-item" id="clearBtn" title="Clear selected cell">&times;</button>
                        <button class="toolbar-item" id="pencilBtn" title="Toggle pencil mode">✎</button>
                        <button class="toolbar-item" id="hintBtn" title="Show a hint">💡</button>
                        <button class="toolbar-item" id="settingsBtn" title="Display options">⚙</button>
                    </div>
                    <div class="toolbar digits" aria-label="Play value inputs">
                        <button class="toolbar-item" id="value-1" title="Enter value 1">1</button>
                        <button class="toolbar-item" id="value-2" title="Enter value 2">2</button>
                        <button class="toolbar-item" id="value-3" title="Enter value 3">3</button>
                        <button class="toolbar-item" id="value-4" title="Enter value 4">4</button>
                        <button class="toolbar-item" id="value-5" title="Enter value 5">5</button>
                        <button class="toolbar-item" id="value-6" title="Enter value 6">6</button>
                        <button class="toolbar-item" id="value-7" title="Enter value 7">7</button>
                        <button class="toolbar-item" id="value-8" title="Enter value 8">8</button>
                        <button class="toolbar-item" id="value-9" title="Enter value 9">9</button>
                    </div>
                </div>
                <div>
                    <div id='hintDescription' class='explanation' rows=3></div>
                </div>
                <!-- Settings - a modal dialog from the play tab -->
                <dialog id="settings-dialog" class="dialog-modal">
                    <header>
                        <h3>Display Options</h3>
                    </header>
                    <div class="dialog-content">
                        <p>These options control how the puzzle is displayed. They do not affect the puzzle itself.</p>
                        <br/>
                        <div>
                            <label class="toggle-switch">
                                <input type="checkbox" role="switch" aria-checked="false" id="autoPencilBtn">
                                <span class="slider"></span>
                                <span class="label-text">Auto pencil marks</span>
                            </label>
                        </div>
                        <div>
                            <label class="toggle-switch">
                                <input type="checkbox" role="switch" aria-checked="true" id="showErrorsBtn" checked>
                                <span class="slider"></span>
                                <span class="label-text">Highlight incorrect entries</span>
                            </label>
                        </div>
                        <div>
                            <label class="toggle-switch">
                                <input type="checkbox" role="switch" aria-checked="true" id="showInvalidCombosBtn" checked>
                                <span class="slider"></span>
                                <span class="label-text">Show invalid combinations in clues</span>
                            </label>
                        </div>                    </div>

                    <footer>
                        <button id="closeBtn" class="primary">Close</button>
                    </footer>

                </dialog>
    `;

    // inject handlers
    mypanel.querySelectorAll('button:not([command])').forEach(btn => {
        btn.addEventListener('click', handleToolbarClick);
    });

    // add the close handler for the settings dialog and hints
    document.querySelector('dialog#settings-dialog button#closeBtn').addEventListener('click', event => {
        const dialog = event.target.closest('dialog');
        if (dialog && dialog.close) dialog.close();
    });
}


function togglePencilmark(cell, value) {
    const space = cell.closest('.puzzleSpace');
    if (!space) return;

    console.debug('Toggle pencilmark for', cell, `value=${value} pencilmarks=${space.dataset.pencilmarks}`);
    if (space.dataset.pencilmarks && space.dataset.pencilmarks.indexOf(value) >= 0) {
        space.dataset.pencilmarks = space.dataset.pencilmarks.replace(value, '');
    } else {
        space.dataset.pencilmarks = (space.dataset.pencilmarks || '') + value;
    }
}

function setCellValue(cell, value) {
    const space = cell.closest('.puzzleSpace');
    if (!space) return;

    console.debug('Set Cell ', cell, ' to ', value);
    space.dataset.value = value;

    // if there were any pencilmarks in this cell - clear them now
    if (value > '') cell.dataset.pencilmarks = '';

    // if we hvae autohints enabled, we need to update related pencilmarks.
    if (Settings.getAutoPencil()) {
        updatePencilmarks(cell);
        if (value == '') resetHints(cell); // and also reset the cell on clear
    }
    
    // if auto-check is enabled - validate this cell
    if (Settings.getHighlightErrors()) {
        if (validateEntry(cell) === false) {
            cell.classList.add('incorrect');
        } else {
            cell.classList.remove('incorrect');
        }
    }
}


// Clue handling (not native popover - decided to make this static location)
function updateClueCombinations(el) {
    // quick sanity check
    if (!el || !el.classList.contains('clueTip')) return;
    
    // find all of the combinations in the clue
    const combos = el.querySelector('.body').children;
    if (!combos || combos.length < 1) return;
    
    // find the location of the clue
    const cellindex = parseInt(String(el.id).substring(5), 10);
    const cellhoriz = String(el.id).endsWith('A');
    const [rows, cols] = getDimensions();
    const cellstep = (cellhoriz) ? 1 : cols;
    console.log(`updateClueCombinations - found ${combos.length} combinations to update for clue @ ${cellindex} ${cellhoriz ? '>' : 'v'}`);
    
    // get all of the values that are already set for this clue...
    const grid = document.getElementById('puzzle-grid');
    let values = [];
    for (let i = cellindex + cellstep; i % cols !== 0 && i < rows*cols; i += cellstep) {
        if (!grid.children[i].classList.contains('puzzleSpace')) {
            break;
        }
        if (grid.children[i].dataset.value) values.push(grid.children[i].dataset.value);
    }
    console.log(`updateClueCombinations - already played: ${values}`);

    // check each combination and set the 'invalidcombo' class
    for (let c of combos) {
        if (values.every(v => c.textContent.includes(v))) {
            console.log(`updateClueCombinations: combo ${c.textContent} OK`);
            c.classList.remove('invalidcombo');
        } else {
            console.log(`updateClueCombinations: combo ${c.textContent} NOT POSSIBLE`);
            c.classList.add('invalidcombo');
        }
    }
}

// Create a new clue tip from the template.
// Override the content based on the source element (the clue button)
function createClueTip(id, cluelength, cluevalue) {    
    // find the template
    const template = document.querySelector('template#clueTipTemplate');
    if (!template || !cluelength || !cluevalue) {
        return;
    }

    // create the tip content
    console.debug('createClueTip for', id);
    const hint = template.content.cloneNode(true).firstElementChild;
    hint.id = id;

    const titleEl = hint.querySelector('.title');
    const strongtext = document.createElement('strong');
    strongtext.textContent = cluevalue;
    titleEl.replaceChildren(
        strongtext,
        document.createTextNode(' in ' + cluelength)
    );

    const bodyEl = hint.querySelector('.body');
    bodyEl.replaceChildren();
    for (let combo of getCombinations(cluelength, cluevalue)) {
        const comboEl = document.createElement('div');
        comboEl.appendChild(document.createTextNode(combo));
        bodyEl.appendChild(comboEl);
    }

    updateClueCombinations(hint);
    console.debug('createClueTip - created ', hint);

    return hint;
}

function toggleClueTipFor(clueEl) {
    if (!clueEl) return;

    // what is the clue?
    const clue = clueEl.closest('.clue');
    if (!clue) return;

    // where is the clue?
    console.debug('toggleClueTip - for cell', clueEl);
    const cluecell = clueEl.closest('.puzzleClue');
    const [clueindex, ] = cell2indexrc(cluecell);
    
    // find the insertion point
    const container = document.getElementById('clue-tips-container');
    if (!container) {
        console.debug('Could not find insertion point for new clues.');
        return;
    }
    
    // make sure the clue has valid information
    const cluelen = clue.dataset.cluelength;
    const clueval = clue.dataset.cluevalue;
    if (!cluelen || !clueval) {
        console.debug(`Missing clue information for clue at ${clueindex}`, clue);
        return;
    }
    
    // create the unique id for this clue instance
    const cluekey = `clue-${clueindex}${clue.classList.contains('clue-right') ? 'A' : 'D'}`;

    // look for an existing popup for this clue
    let cluepopup = container.querySelector(`#${cluekey}`);
    if (cluepopup) {
        console.debug('  - popup already exists. Toggle visibility.');
        if (cluepopup.hasAttribute('aria-hidden')) {
            updateClueCombinations(cluepopup);
            cluepopup.removeAttribute('aria-hidden');
        } else {
            cluepopup.setAttribute('aria-hidden', '');
            return;
        }
    } else {    
        const tip = createClueTip(cluekey, cluelen, clueval);
        console.debug(`  - create and show new new clue tip for clue ${clueval} in ${cluelen} at ${cluekey}`, tip);
        container.appendChild(tip);
    }
    
    // 
    // TODO: fade out invalid combinations
    
    
}



// handler for all toolbar buttons
function handleToolbarClick(event) {
    if (event.target.id === 'clearBtn') {
        console.debug('Play panel: Clear cell');
        const selectedCell = document.querySelector('.puzzleSpace[aria-selected=true]');
        if (!selectedCell) return;
        if (playState.pencilMode) {
            const hints = selectedCell.querySelector('.puzzleCellHintsGrid');
            hints.dataset.pencilmarks = '';
        } else {
            setCellValue(selectedCell, '');
        }
    } 
    else if (event.target.id === 'pencilBtn') {        
        console.debug('Play panel: toggle pencil mode');

        playState.pencilMode = !playState.pencilMode;
        event.target.setAttribute('aria-pressed', playState.pencilMode);
        document.querySelector('.puzzleControls#panel-play .toolbar.digits').classList.toggle('pencil', playState.pencilMode);    
    }
    else if (event.target.id === 'hintBtn') {
        console.debug('Play panel: get a hint');
    }
    else if (event.target.id === 'settingsBtn') {
        const dialog = document.querySelector('dialog#settings-dialog');
        dialog.showModal();
    }
    else if (event.target.id.startsWith('value-') ) {
        const selectedCell = document.querySelector('.puzzleSpace[aria-selected=true]');
        if (!selectedCell) return;

        if (playState.pencilMode) {
            togglePencilmark(selectedCell, event.target.id[6]);
        } else {
            setCellValue(selectedCell, event.target.id[6]);
        }
    }
    else {
        console.debug('Play panel other event:', event);
    }
}

