/**
 * Settings-Dialog
 * 
 * Implement the settings dialog panel
 * only the init() function is exposed - and should be renamed during import.
 */

'use strict';

import { validateEntry } from './kakuro-solve.js';
import { resetHints } from './kakuro-utils.js';
import PlayPanel from './play-panel.js';

export default { init, getAutoPencil, getHighlightErrors, getShowInvalidCombos };

const DIALOG_ID = 'settings-dialog';
const AUTO_PENCIL_ID = 'autoPencilBtn';
const SHOW_ERRORS_ID = 'showErrorsBtn';
const SHOW_INVALIDCOMBO_ID = 'showInvalidCombosBtn';

function init() {
    const settingsDialog = document.getElementById(DIALOG_ID);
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

    if (event.target.id === AUTO_PENCIL_ID) {
        if (event.target.checked) {
            // reset all hints and enable auto-updates
            for (let cell of document.getElementById('puzzle-grid').getElementsByClassName('puzzleSpace')) {
                resetHints(cell, true);
            }
        }
        else { 
            // clear all existing hints when we turn off
            for (let cell of document.getElementById('puzzle-grid').getElementsByClassName('puzzleSpace')) {
                cell.dataset.pencilmarks = '';
            }
        }
    }  else if (event.target.id === SHOW_ERRORS_ID) {
        if (event.target.checked) {
            // run through all filled in cells to check their values
            document.querySelectorAll('.puzzleSpace:not([data-value=""])').forEach(e => {
                if (validateEntry(e) === false) {
                    e.classList.add('incorrect');
                } else {
                    e.classList.remove('incorrect');
                }
            });
        } else {
            // clear all cells with an invalid marker
            document.querySelectorAll('.puzzleSpace.incorrect').forEach(e => {
                e.classList.remove('incorrect');
            }
            );
        }
    } else if (event.target.id === SHOW_INVALIDCOMBO_ID) {
        if (event.target.checked) {
            // tell each of the clue tips to check again
            document.querySelectorAll('.clueTip').forEach(e => {
                PlayPanel.updateClueCombinations(e);
            });
        } else {
            // forcibly remove any invalid clue tips
            document.querySelectorAll('.clueTip .body .invalidcombo').forEach(e => {
                e.classList.remove('invalidcombo');
            });
        }
    }

}

function getAutoPencil() { return document.getElementById(AUTO_PENCIL_ID).checked; }
function getHighlightErrors() { return document.getElementById(SHOW_ERRORS_ID).checked; }
function getShowInvalidCombos() { return document.getElementById(SHOW_INVALIDCOMBO_ID).checked; }
