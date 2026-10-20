/**
 * Settings-Dialog
 * 
 * Implement the settings dialog panel
 * only the init() function is exposed - and should be renamed during import.
 */

'use strict';

import { resetHints } from './kakuro-utils.js';

const ENABLE_CLUES = 'enableClues';
const AUTO_PENCIL = 'autoPencil';
const HIGHLIGHT_ERRORS = 'highlightErrors';

export default { init, ENABLE_CLUES, AUTO_PENCIL, HIGHLIGHT_ERRORS };

function init() {
    const settingsDialog = document.getElementById('settings-dialog');
    if (!settingsDialog) {
        console.warn('Settings Dialog panel: could not find dialog.');
        return;
    }
    
    // connect the switches
    settingsDialog.querySelectorAll('input[type="checkbox"]').forEach(sw => {
        sw.addEventListener('change', switchEventHandler);
    });
}


// Event handlers for switches - used to control puzzle display options
function switchEventHandler(event) {
    console.debug('Switch changed: ', event.target.id, event.target.checked);

    if (event.target.id === 'showCluesBtn') {
        // save the setting
        document.querySelector('.puzzle-grid').dataset[ENABLE_CLUES] = event.target.checked;

        // need to put the clues into the tab flow manually?
        document.querySelectorAll('.puzzle-grid .clue').forEach(clue => {
            clue.setAttribute('tabindex', (event.target.checked) ? '0' : '-1');
        });

        // hide any open clue tip when closing
        if (!event.target.checked) {
            document.querySelectorAll('.clueTip').forEach(tip => tip.setAttribute('aria-hidden', ''));
        }
    }   
    else if (event.target.id === 'autoPencilBtn') {
        document.querySelector('.puzzle-grid').dataset[AUTO_PENCIL] = event.target.checked;
        if (event.target.checked) {
            // reset all hints and enable auto-updates
            for (let cell of document.getElementById('puzzle-grid').getElementsByClassName('puzzleSpace')) {
                resetHints(cell, true);
            }
        }
        else { 
            // clear all existing hints when we turn off
            for (let cell of document.getElementById('puzzle-grid').getElementsByClassName('puzzleCellHintsGrid')) {
                cell.dataset.pencilmarks = '';
            }
        }
    }  else if (event.target.id === 'showErrorsBtn') {
        document.querySelector('.puzzle-grid').dataset[HIGHLIGHT_ERRORS] = event.target.checked;
    }

}


