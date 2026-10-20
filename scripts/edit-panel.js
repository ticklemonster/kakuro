/**
 * Edit-Panel
 * 
 * Implement the logic for the edit panel
 * The init() function runs automatically on import.
 */

'use strict';

import { createEmptyPuzzle, cell2indexrc, validatePuzzle } from './kakuro-utils.js';

export default { init, update };


function setClueValue(cell, value) {
    const space = cell.closest('.puzzleSpace');
    if (!space) return;

    const inp = space.querySelector('.puzzleInput');
    if (!inp) return;

    console.debug('Set Cell ', cell, ' to ', value);
    inp.textContent = value;

    // if there were any pencilmarks in this cell - clear them now
    const hints = space.querySelector('.puzzleCellHintsGrid');
    if (hints) hints.dataset.pencilmarks = '';
}

function editDigitEvent(value) {
    const clue = document.querySelector('.puzzle-grid .clue[aria-selected=true]');
    console.debug('Edit clue digit:', value, 'for', clue);

    if (clue && value === 'clear') {
        clue.dataset.cluevalue = '';
        return;
    }
    if (!clue || !value || isNaN(parseInt(value))) return;

    let newvalue = parseInt(`${clue.dataset.cluevalue}${value}`) % 100;
    if (newvalue > 45) newvalue %= 10;
    
    clue.dataset.cluevalue = newvalue;

}

function validateClueEntryEvent(event) {
    const clue = (event && event.target) || undefined;
    if (!clue) return;

    // check the entry
    console.debug('validateClueEntry for ', clue);
    const cluevalue = parseInt(clue.dataset.cluevalue, 10);
    if (isNaN(cluevalue) || cluevalue < 1 || cluevalue > 45) {
        clue.removeAttribute('data-cluevalue');
        clue.removeAttribute('data-cluelength');
    }
    else {
        clue.setAttribute('data-cluevalue', cluevalue);
        clue.setAttribute('data-cluelength', '');   // to be determined at check time
    }

}
// function clearPuzzle() {
//     createEmptyPuzzle(document.getElementById('edit-rows').value, document.getElementById('edit-cols').value);
// }

function resetSizeHandler() {
    console.debug('Set size to ', document.getElementById('edit-cols').value,
        'x', document.getElementById('edit-rows').value
    );

    const mypanel = document.getElementById('panel-edit');
    
    // replace all of the content with new cells
    createEmptyPuzzle(document.getElementById('edit-rows').value, document.getElementById('edit-cols').value);
    document.querySelectorAll('.clue-right,.clue-down').forEach(clue => {
        clue.setAttribute('tabindex', '0');
    });


    // close this details setion and open the next 
    mypanel.getElementsByTagName('details')[0].open = false;
    mypanel.getElementsByTagName('details')[1].open = true;
}


// update the currently selected cell
// returns 
function update(cell) {
    const selectedcell = cell || document.querySelector('.puzzle-grid .selected');
    
    // is the "space making" mode selected?
    if (document.getElementById('edit-space').getAttribute('aria-pressed') === 'true') {
        if (selectedcell.classList.contains('puzzleClue')) {
            const [, row, col] = cell2indexrc(selectedcell);
            if (row !== 0 && col !== 0) {
                try {
                    // try changing clues to space
                    const cellTemplate = document.querySelector('template#cellTemplate');
                    const space = cellTemplate.content.cloneNode(true).firstElementChild;
                    selectedcell.replaceWith(space);
                    return space;
                } catch (err) {
                    console.debug('   Cell type change error.', err);
                }
            }
        }

        return selectedcell;
    }

    // or are we making clues?
    if (document.getElementById('edit-clue').getAttribute('aria-pressed') === 'true') {
        // change spaces to clues and do nothing else this turn
        if (selectedcell.classList.contains('puzzleSpace')) {
            try {
                const clueTemplate = document.querySelector('template#clueTemplate');
                const clue = clueTemplate.content.cloneNode(true).firstElementChild;
                selectedcell.replaceWith(clue);
                return clue;
            } catch (err) {
                console.debug('   Cell type change error.', err);
            }
            return selectedcell;
        }
    }

    // if we've clicked on a clue, then work through the edit points
    if (selectedcell.classList.contains('puzzleClue')) {
        // and enable the cell values editor
        let selectedclue = selectedcell.querySelector('.clue[aria-selected=true]');
        console.debug('EditPanel:Update - click on current puzzleClue', selectedcell, ' with clue', selectedclue);
        if (!selectedclue) {
            // if there is no currently select clue - select the clue pointing right
            const cluer = selectedcell.querySelector('.clue-right');
            cluer.setAttribute('aria-selected', 'true');
            if (!cluer.dataset.cluevalue) cluer.dataset.cluevalue = '';
            cluer.addEventListener('blur', validateClueEntryEvent, { once: true });

            // set the focus for key input and enable the digit inputs
            cluer.focus();
            document.querySelectorAll('.toolbar.digits button').forEach(b => b.disabled = false);
            
            return cluer;   // this is the new selected cell
        }
        else if (selectedclue.classList.contains('clue-right')) {                
            // if the clue-right was already seleted - select the clue-down
            const clued = selectedcell.querySelector('.clue-down');
            clued.setAttribute('aria-selected', 'true');
            if (!clued.dataset.cluevalue) clued.dataset.cluevalue = '';
            clued.addEventListener('blur', validateClueEntryEvent, { once: true });
            
            // set the focus for key input and enable the digit inputs
            clued.focus();
            document.querySelectorAll('.toolbar.digits button').forEach(b => b.disabled = false);

            return clued;   // clue-down is the new selection
        }
        else {
            // make sure no clue is selected and digits are disabled
            selectedcell.focus();
            selectedcell.querySelectorAll('.clue').forEach(c => {
                c.removeAttribute('aria-selected');
            });
            document.querySelectorAll('.toolbar.digits button').forEach(b => b.disabled = true);

            return selectedcell;
        }
    }

    console.debug('EditPanel:Update over a something else: ', selectedcell);
    return selectedcell;
}


function init() {
    console.debug('init [Edit Panel]');

    const mypanel = document.getElementById('panel-edit');
    if (!mypanel) {
        console.warn('Could not find insert location for panel-edit');
        return;
    }

    // set some defaults
    let rows = document.getElementById('puzzle-grid').dataset.rows || 9;
    let cols = document.getElementById('puzzle-grid').dataset.cols || 9;
    document.getElementById('edit-cols').value = cols;
    document.getElementById('edit-rows').value = rows;
    
    // 1. set size 
    document.getElementById('set-size-btn').addEventListener('click', () => {
        const confirmDialog = document.getElementById('edit-confirm-dialog');
        if (confirmDialog && confirmDialog.showModal) {
            confirmDialog.showModal();
        } else {
            console.debug('Could not find confirmation dialog. Going ahead anyway');
            resetSizeHandler();
        }
    });

    // 2. edit the puzzle
    document.getElementById('edit-space').addEventListener('click', (e) => {
        document.getElementById('edit-space').setAttribute('aria-pressed', 'true');
        document.getElementById('edit-clue').setAttribute('aria-pressed', 'false');
    });
    document.getElementById('edit-clue').addEventListener('click', () => {
        document.getElementById('edit-space').setAttribute('aria-pressed', 'false');
        document.getElementById('edit-clue').setAttribute('aria-pressed', 'true');
    });

    // hide the digit entry buttons until needed
    mypanel.querySelectorAll('.toolbar.digits button').forEach(b => {
        b.disabled = true;
        b.addEventListener('click', e => { editDigitEvent(e.target.dataset.value); });
    });

    // respond to the pop-up for resize confirmation
    document.getElementById('edit-confirm-yes').addEventListener('click', () => {
        resetSizeHandler();
    });

    // 3. Validate the puzzle
    document.getElementById('validate-btn').addEventListener('click', () => {
        validatePuzzle();
    });
}
