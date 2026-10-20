'use strict';

const VERSION = '2.0.0';

// import the tab panels
import LoadPanel from './load-panel.js';
import EditPanel from './edit-panel.js';
import PlayPanel from './play-panel.js';
import SettingsDialog from './settings-dialog.js';
// import clueTips from './cluetips.js';

// import game utils
import { getCombinations } from './kakuro-utils.js';
import SolveSingle from './solve-single.js';
import ReduceValidCombos from './reduce-validcombos.js';


const Solve_Steps = [
    SolveSingle, ReduceValidCombos,
];

let state = {
    mode: 'play',
    selectedCell: undefined,
    pendingStep: ''
};



function applyPendingStep() {
    if (pendingStep !== null) {
        console.log('Applying pending ' + pendingStep.type + ' step...');
        puzzle.applyStep(pendingStep);
        view.removeAllHighlights();
        pendingStep = null;
    }
}

function nextStep() {
    if (!puzzle || !view) return;

    applyPendingStep();

    if (puzzle.getUnfinishedCount() == 0) {
        document.querySelector('#stepDescription').value = 'Finished!';
        return;
    }

    document.querySelector('#nextStepButton').disabled = true;
    //view.setShowValueHints(true);

    console.debug('\nNEXT STEP\n------------------------------------------------------------\n');
    let didSomething = true;
    while (didSomething && !pendingStep) {
        didSomething = false;

        for (let step of Solve_Steps) {
            console.debug('STEP ' + step.name() + '...');
            const stepresult = step.solve(puzzle);
            if (stepresult) {
                //console.debug('\tSUCCESS', stepresult.title);
                didSomething = true;   // won't be done until the user accepts it

                let waitForUser = view.showStep(stepresult);
                if (waitForUser) {
                    document.querySelector('#stepDescription').value = stepresult.description;
                    document.querySelector('#stepDescription').focus();
                    pendingStep = stepresult;
                } else {
                    puzzle.applyStep(stepresult);
                    pendingStep = null;
                }
                break;
            }
        }

        if (!didSomething && !pendingStep) {
            // NO MORE SOLVING IDEAS!
            console.debug('NO STEPS REMAIN.');
            document.querySelector('#stepDescription').value = 'No more ideas. Sorry';
        }
    }

    //console.debug (puzzle.getUnfinishedCount() + ' cells remaining');
    document.querySelector('input#showValues').disabled = true;
}

function switchTab(target) {
    document.querySelectorAll('[role=tab]').forEach(tab => {
        const isTarget = (tab === target);
        tab.setAttribute('aria-selected', isTarget);
        tab.setAttribute('tabindex', isTarget ? '0' : '-1');
    });
    
    const targetPanelId = target.getAttribute('aria-controls');
    document.querySelectorAll('[role=tabpanel]').forEach(panel => {
        panel.setAttribute('aria-selected', panel.id === targetPanelId);
    });
        
    state.mode = target.id.substring(4);
    if (state.mode === 'play') {
        // do anything we need to change modes
    }
    else if (state.mode === 'edit') {
        // enable all of the clues when we change modes
        document.querySelectorAll('.clue-right,.clue-down').forEach(clue => {
            clue.setAttribute('tabindex', 0);
        });
    }
    console.debug(`game mode changed to: ${state.mode}`);
}
function switchTabEvent(event) {
    if (event.target) switchTab(event.target);
}

// TODO - Check a puzzle is valid after load

// TODO - Rate a puzzle difficulty?



// TODO - Move Clue Tips to PLAY

// Clue handling (not native popover - decided to make this static location)
// Override the content based on the popover source element (the clue button)
function createClueTip(clueEl) {
    const template = document.querySelector('template#clueTipTemplate');
    const source = clueEl.closest('.clue');

    if (!source || !template) {
        return;
    }
    // update the popover content based on the source clue
    
    const hint = template.content.cloneNode(true).firstElementChild;
    hint.id = `clue-${source.dataset.cluelength}-${source.dataset.cluevalue}`;

    const titleEl = hint.querySelector('.title');
    const strongtext = document.createElement('strong');
    strongtext.textContent = source.dataset.cluevalue;
    titleEl.replaceChildren(
        strongtext,
        document.createTextNode(' in ' + source.dataset.cluelength)
    );

    const bodyEl = hint.querySelector('.body');
    bodyEl.replaceChildren();
    for (let combo of getCombinations(source.dataset.cluelength, source.dataset.cluevalue)) {
        const comboEl = document.createElement('div');
        comboEl.appendChild(document.createTextNode(combo));
        bodyEl.appendChild(comboEl);
    }

    console.debug('createClueTip - created ', hint);

    return  document.getElementById('clue-tips-container').appendChild(hint);
}

function toggleClueTipFor(clueEl) {
    // get the source element info
    const node = clueEl.closest('.clue');
    if (!node) {
        console.debug('Wrong type of element provided for toggleClueTipFor', clueEl);
        return;
    }

    const len = node.dataset.cluelength;
    const val = node.dataset.cluevalue;
    if (!len || !val) {
        console.debug('No clue information provided for clue in toggleClueTipFor', node);
        return;
    }
    
    const container = document.getElementById('clue-tips-container');
    if (!container) {
        console.debug('Could not find insertion point for new clues.');
        return;
    }

    // try to find an existing clue if there is one...
    const clueid = `clue-${len}-${val}`;
    let cluetip = undefined;
    for (let tip of container.children) {
        if (tip.id === clueid) {
            cluetip = tip;
            break;
        }
    }

    if (!cluetip) {
        cluetip = createClueTip(node);
    } else {
        if (cluetip.hasAttribute('aria-hidden')) {
            cluetip.removeAttribute('aria-hidden');
        } else {
            cluetip.setAttribute('aria-hidden', '');
        }

    }

    // TODO: fade out invalid combinations
    
    
}

// handler for all clicks on puzzle grid
function handlePuzzleClick(event) {
    
    if (state.mode === 'play') {
        const clue = event.target.closest('.clue');
        if (clue) {
            // console.debug('Main: click on clue', clue);
            toggleClueTipFor(event.srcElement);
        } else {
            const puzzlespace = event.target.closest('.puzzleSpace');
            if (puzzlespace) {
                // console.debug('Main: click on space: ', event.target, ' => ', puzzlespace);
                setSelection(puzzlespace);
            }
        }
    }
    else if (state.mode === 'edit') {
        const clue = event.target.closest('.clue');
        if (clue) {
            console.debug('Main: EDIT this clue');
        } else {
            const cell = event.target.closest('.puzzleSpace,.puzzleClue');
            if (cell) {
                // console.debug('Main: click on cell ', event.target, ' => ', cell);
                setSelection(EditPanel.update(cell));
            }
        }
    }

}

function handleKeyEvents(event) {
    // pressing a number key - same as clicking the button on the active tab
    if (event.keyCode >= 48 && event.keyCode <= 57) {
        const key = String.fromCharCode(event.keyCode);
        // console.debug(`Key ${event.code} pressed = '${key}' in mode ${state.mode}`);
        if (state.mode === 'play' && event.keyCode > 48) {
            const btn = document.querySelector('#panel-play button#value-' + key);
            if (btn) {
                console.debug('send click event to', btn);
                btn.click();
            } else {
                console.debug('could not find matching button in panel-play');
            }
        } else if (state.mode === 'edit') {
            const btn = document.querySelector(`#panel-edit .toolbar.digits button[data-value="${key}"]`);
            if (btn) btn.click();
            else console.debug(`Could not find edit button for digit ${key}`, btn);
        }
    } 
    // Escape key should close popups
    else if (event.keyCode === 27) {
        // first ... look for a clue tip
        const firstOpenTip = document.querySelector('.clueTip:not([aria-hidden])');
        if (firstOpenTip) {
            firstOpenTip.setAttribute('aria-hidden', '');
            return;
        }
        // then try to unselect the current cell
        if (state.selectedCell) {
            setSelection();
            return;
        }
    }
    else if (event.keyCode === 13) {
        console.debug(`Main: Key ${event.code} => select current cell?`);
        if (document.activeElement && document.activeElement.classList.contains('puzzleSpace')) {
            setSelection(document.activeElement);
        }
    }
    
    // backspace or delete
    else if (event.keyCode === 8 || event.keyCode === 46) {
        console.debug(`Main: Key ${event.code} in mode ${state.mode} => clear current`);
        if (state.mode === 'play') {
            const btn = document.querySelector('#panel-play button#clearBtn');
            if (btn) btn.click();
        }
        else if (state.mode === 'edit') {
            const btn = document.querySelector('#panel-edit button[data-value=clear]');
            if (btn) btn.click();
        }
    }

    // arrow key navigation for keyboard?
    else if (event.keyCode >= 37 && event.keyCode <= 40 && document.activeElement && 
        document.activeElement.classList.contains('puzzleSpace')) 
    {
        const grid = document.querySelector('.puzzle-grid');
        const rows = parseInt(grid.dataset.rows);
        const cols = parseInt(grid.dataset.cols);
        const idx = Array.from(grid.childNodes).indexOf(document.activeElement);
        
        let row = Math.trunc(idx / cols);
        let col = idx % cols;
        // ArrowLeft 37, ArrowRight 39
        let dx = (event.keyCode == 37) ? -1 : (event.keyCode == 39) ? 1 : 0;
        // ArrowUp 38, ArrowDown 40
        let dy = (event.keyCode == 38) ? -1 : (event.keyCode == 40) ? 1 : 0;
            
        // console.debug(`Main: Key ${event.code} => arrow navigation ${idx}=(${col},${row}) + (${dx},${dy})`);
        
        // find the next space in that direction...
        do {
            row += dy;
            if (row >= rows) { row = 0; col = (col + 1) % cols; }
            if (row < 0) { row = rows - 1; col = (col + cols - 1) % cols; }

            col += dx;
            if (col >= cols) { col = 0; row = (row + 1) % rows; }
            if (col < 0) { col = cols - 1; row = (row + rows - 1) % rows; }
            
        } while (!grid.childNodes[row*cols + col].classList.contains('puzzleSpace'));

        // set the next active node
        // console.debug(`Main:  arrow to (${col},${row})`);
        grid.childNodes[row * cols + col].focus();
        setSelection(grid.childNodes[row * cols + col]);
    }

    else {
        console.debug('unknown key', event.code, event.keyCode);
    }
}

function setSelection(cell) {
    if (state.selectedCell) {
        state.selectedCell.removeAttribute('aria-selected');
    }

    if (cell) {
        state.selectedCell = cell;
        state.selectedCell.setAttribute('aria-selected', 'true');
    } else {
        state.selectedCell = null;
    }
}


// Initialize with an anonymous function
(function() {
    console.info(`--- Ticklemonster's Kakuro v${VERSION} ---`);
    const puzzleEl = document.querySelector('.puzzle-grid');

    // load the tab panel functions
    LoadPanel.init();
    EditPanel.init();
    PlayPanel.init();
    SettingsDialog.init();

    // load the puzzle from session storage if available,
    const savedstate = window.sessionStorage.getItem('@kakuro/puzzle');
    if (savedstate) {
        // consider this as a manually entered puzzle?
        document.getElementById('puzzleInput').value = savedstate;
        document.querySelector('button#loadPuzzleBtn').click();
        document.getElementById('puzzleInput').value = '';
    }    

    // connect the tab buttons
    document.querySelectorAll('button[role=tab]').forEach(btn => {
        btn.addEventListener('click', switchTabEvent);
    });    

    // add a listener to catch any cell clicked / key pressed in the puzzle
    puzzleEl.addEventListener('click', handlePuzzleClick);
    puzzleEl.addEventListener('keydown', handleKeyEvents);

    document.getElementById('clue-tips-container').addEventListener('click', (event) => {
        const tooltip = event.target.closest('.clueTip');
        tooltip.setAttribute('aria-hidden', '');
        
    });
})();

