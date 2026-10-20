/**
 * play-Panel
 * 
 * Implement the logic for the play panel AND for running a game
 * The init() function runs automatically on import.
 */

'use strict';

import Settings from './settings-dialog.js';
import { resetHints, updatePencilmarks, validateEntry } from './kakuro-utils.js';

export default { init };

const playState = {
    pencilMode: false
};


function init() {
    console.debug('init [Play Panel]');

    const mypanel = document.getElementById('panel-play');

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

    const hints = space.querySelector('.puzzleCellHintsGrid');
    if (!hints) return;

    console.debug('Toggle pencilmark for', cell, hints.dataset.pencilmarks, value);
    if (hints.dataset.pencilmarks.indexOf(value) >= 0) {
        hints.dataset.pencilmarks = hints.dataset.pencilmarks.replace(value, '');
    } else {
        hints.dataset.pencilmarks = hints.dataset.pencilmarks + value;

    }
}

function setCellValue(cell, value) {
    const space = cell.closest('.puzzleSpace');
    if (!space) return;

    const inp = space.querySelector('.puzzleInput');
    if (!inp) return;

    console.debug('Set Cell ', cell, ' to ', value);
    inp.textContent = value;

    // if there were any pencilmarks in this cell - clear them now
    const hints = space.querySelector('.puzzleCellHintsGrid');
    if (hints && value > '') hints.dataset.pencilmarks = '';

    // if we hvae autohints enabled, we need to update related pencilmarks.
    const autopencil = document.querySelector('.puzzle-grid').dataset[Settings.AUTO_PENCIL] || false;
    if (autopencil) {
        updatePencilmarks(cell);
        if (value == '') resetHints(cell); // and also reset the cell on clear
    }
    
    // if auto-check is enabled - validate this cell
    const validate = document.querySelector('.puzzle-grid').dataset[Settings.HIGHLIGHT_ERRORS] || false;
    if (validate) {
        validateEntry(cell);
    }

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

