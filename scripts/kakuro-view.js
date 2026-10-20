import { serializeKakuro as KakuroStore } from './kakuro-utils.js';

export default class KakuroView {
    constructor (puzzle) {
        if (!(puzzle instanceof KakuroStore)) {
            throw new Error('KakuroView constructor must supply a KakuroStore object');
        }
        this.puzzle = puzzle;
        this.renderEl = null;
        // this.showClueHints = false;
        // this.showValueHints = false;
        // this.shouldWaitForUser = false;
       
        // subscribe to puzzle updates, if we can...
        this.puzzle.addEventListener('update', (e) => this.onStoreUpdate(e));
        this.puzzle.addEventListener('update-mask', (e) => this.onStoreUpdateMask(e));

        // bind the event handlers
        this.toggleCombinationsHover = this.toggleCombinationsHover.bind(this);
        this.handleCellChange = this.handleCellChange.bind(this);

        console.debug(`Created new KakuroView with ${puzzle.rows}x${puzzle.cols} puzzle`);
    }

    // 
    // Rendering functions
    //
    // renderHtml will draw the FULL HTML to the supplied element
    //
    renderHtml (htmlelement) {
        if (!(htmlelement instanceof HTMLElement)) {
            throw new Error('KakuroView constructor must supply a HTMLElement object');
        }
        this.renderEl = htmlelement;

        // build the base table...
        let puzzleTable = document.createElement('div');
        puzzleTable.className = 'puzzleGrid';
        puzzleTable.style.setProperty('--grid-rows', this.puzzle.grid.length);
        puzzleTable.style.setProperty('--grid-columns', this.puzzle.grid[0].length);

        // build the tablecontent...
        let taborder = 1;
        for (const r in this.puzzle.grid) {
            for (const c in this.puzzle.grid[r]) {
                let cell = document.createElement('div')
                let data = this.puzzle.grid[r][c];
                
                cell.id = data.ref;
                puzzleTable.appendChild(cell);
                if (data.isSpace) {
                    cell.className = 'puzzleSpace';
            
                    // need a container div to hold the two content parts
                    let cellContent = cell.appendChild (document.createElement('div'));
                    cellContent.className = 'puzzleCellContainer';
                        
                    // append a hint table elements to this item...
                    let hinttable = cellContent.appendChild( document.createElement('div') );
                    hinttable.className = 'puzzleCellHintsGrid';
                    for (let n = 0; n < 9; n++) {
                        let hint = document.createElement('div');
                        hint.id = `${cell.id}--${n+1}`;
                        hint.className = 'hintDigit';
                        hint.innerText = n+1;
                        hint.contentEditable = false;
                        hinttable.appendChild(hint);
                    }
            
                    // add a value display/edit node      
                    let inputNode = cellContent.appendChild( document.createElement('input') );
                    inputNode.className = 'puzzleInput';
                    inputNode.setAttribute('maxlength', '9');
                    inputNode.setAttribute('inputmode', 'numeric');
                    inputNode.setAttribute ('taborder', taborder++);
                    inputNode.addEventListener('keydown', this.filterKeyPresses);
                    inputNode.addEventListener('input', this.handleInput);
                    inputNode.addEventListener('change', (event) => this.handleCellChange(event, data.ref));
                } else {
                    // add the clue to the grid
                    cell.className = 'puzzleClue';

                    // need a container div to position the clue text
                    let cellContent = cell.appendChild (document.createElement('div'));
                    cellContent.className = 'puzzleCellContainer';

                    for (const c in data.clues) {
                        let clueDiv = cellContent.appendChild (document.createElement('div'));
                        clueDiv.appendChild (document.createTextNode (data.clues[c].value));
                        clueDiv.setAttribute ('data-cluename', data.clues[c].name);
                        clueDiv.addEventListener ('click', this.toggleCombinationsHover);
                        clueDiv.className = data.clues[c].isHorizontal ? 'clueRight' : 'clueDown';

                        // build the popup for a clue (if the hint is selected)
                        let hintPopup = clueDiv.appendChild (document.createElement('div'));
                        hintPopup.className = 'clueContainer';

                        const clue_title = hintPopup.appendChild(document.createElement('div'));
                        clue_title.className = 'title';
                        clue_title.textContent = `${data.clues[c].value} in ${data.clues[c].cells.length}`;

                        const clue_body = hintPopup.appendChild(document.createElement('div'));
                        clue_body.className = 'body';
                        let values = data.clues[c].cells.map (cl => cl.value)
                            .filter (cl => cl > 0);
                        
                        data.clues[c].combinations.forEach( combo => {
                            const valid = values.reduce( (pr, val) => combo.indexOf(val) < 0 ? false : pr, true);
                            let rval = clue_body.appendChild (document.createElement('span'));
                            rval.className = valid ? 'validcombo' : 'invalidcombo';
                            rval.textContent = ' (' + combo.split('').join(',') + ') ';
                        });

                        // clicking on the coue should NOT close the popup
                        clueDiv.addEventListener ('click', this.toggleCombinationsHover);

                        // clicking on the popup should close it
                        hintPopup.addEventListener ('click', (event) => {
                            event.stopPropagation();
                            hintPopup.classList.remove('is-open');
                        });
                    }
                }
            }
        }

        htmlelement.innerHTML = ''; // Is there a better way to do this?
        htmlelement.appendChild (puzzleTable);
    }

    showValueHints (show) {
        if (!this.renderEl) return;
        this.renderEl.querySelectorAll('.puzzleCellHintsGrid').forEach(hints => {
            hints.classList.toggle('showHints', show);
        });
        // this.renderEl.querySelectorAll('.clueRight, .clueDown').forEach(clue => 
        //     clue.classList.toggle('showClues'));
    }
    // showHintDigits (cell, show) {
    //     if (show === undefined || show === null) {
    //         show = this.showValueHints;
    //     }
    
    //     let data = this.puzzle.getDataAtRef(cell.id);
    //     for (const digit of cell.getElementsByClassName('hintDigit')) {
    //         const digitval = parseInt(digit.id[digit.id.length - 1]);
    //         const isValid = this.puzzle.isValidValueForRef(digitval, cell.id);
    //         const isSolved = (data.value !== undefined);
    //         let showdigit = show && !isSolved && isValid;
    //         digit.style.visibility = showdigit ? 'visible' : 'hidden';
    //     }
    // }
    highlightHintDiff (cell, oldmask, newmask) {
        // console.debug('highlightHintDiff', cell, 
        //     oldmask.toString(2).padStart(9,'0'), 
        //     newmask.toString(2).padStart(9,'0'));
        if (cell === undefined || cell === null) return;

        // this will ALWAYS force showing the hint digits
        for (let n = 1; n <= 9; n++) {
            const digitMask = 1 << (n - 1);
            const digitElem = cell.querySelector(`#${cell.id}--${n}`);
            //console.debug('\tDigit: ', digitElem);
            digitElem.style.visibility = (digitMask & oldmask) || (digitMask & newmask) ? 'visible' : 'hidden';
            if ((digitMask & oldmask) && !(digitMask & newmask)) {
                digitElem.classList.add('removed');
            }
            if ((digitMask & newmask) && !(digitMask & oldmask)) {
                digitElem.classList.add('added');
            }
        }        
    }
    
    showStep (solveStep) {
        if (!this.renderEl) {
            console.warn('KakuroView.showStep with invalid render element', this.renderEl);
            return;
        }

        // highlight cells from matching rules...
        for (const i in solveStep.cells) {
            const element = this.renderEl.querySelector (`#${solveStep.cells[i].ref}`);

            if (solveStep.type === 'SOLVE') {
                console.debug('KakuroView.showStep   SOLVE ', solveStep.cells[i].ref + ' = ' + solveStep.values[i]);
                element.classList.add('solveStep');
                this.showHintDigits (element, false);
    
                const inputel = element.querySelector('input');
                inputel.value = solveStep.values[i];
                this.shouldWaitForUser = true;
            } 
            else if (solveStep.type === 'REDUCE') {
                console.debug('KakuroView.showStep  REDUCE ', solveStep.cells[i].ref + ' = ' + solveStep.valueMasks[i].toString(2).padStart(9,'0'));
                // highlight the values that will be removed from the possible set
                if (this.showValueHints) {
                    this.highlightHintDiff (element, solveStep.cells[i].valuemask, solveStep.valueMasks[i]);
                }
                this.shouldWaitForUser = this.showValueHints;
            } else {
                console.warn('KakuroView.showStep - Unknown step type: ' + solveStep.type);
            }
        }

        // highlight cells in the constraints...
        for (let clue of solveStep.constraints) {
            for (let cell of clue.cells) {
                let element = this.renderEl.querySelector ('#'+cell.ref);
                element.classList.add('solveConstraint');
            }
        }

        // should we wait for the user?
        return this.shouldWaitForUser;
    }

    getWaitForUser () {
        return this.shouldWaitForUser;
    }
    removeAllHighlights() {
        this.renderEl.querySelectorAll('.solveConstraint').forEach(cell => cell.classList.remove('solveConstraint'));
        this.renderEl.querySelectorAll('.solveStep').forEach(cell => cell.classList.remove('solveStep'));
        this.renderEl.querySelectorAll('.hintDigit').forEach(cell => cell.classList.remove(['added', 'removed']));
    }

    //
    // Respond to underlying data changes
    //
    onStoreUpdate (event) {
        if (!event.detail || !event.detail.updated) return;

        // update each updated cell...
        for (const cell of event.detail.updated) {
            //console.debug('\tUpdated value for ' + cell.ref);

            const elem = this.renderEl.querySelector('#' + cell.ref);
            const inputel = elem.querySelector('input');
            inputel.value = cell.value;
            inputel.classList.add('updated');
        }
    }
    onStoreUpdateMask (event) {
        if (!event.detail || !event.detail.updated) return;

        for (const cell of event.detail.updated) {
            //console.debug('\tUpdated mask for ' + cell.ref);
            const elem = this.renderEl.querySelector('#' + cell.ref);
            this.showHintDigits (elem);
        }
    }

    //
    // Popup handler for clue combinations
    //
    toggleCombinationsHover (event) {
        console.debug('toggleCombinationsHover', event.target, event.target.classsList);
        const showClues = document.querySelector('#showClues').checked;
        const targetpopup = event.target.querySelector('.clueContainer');
        if (!showClues || !targetpopup) return;
        if (targetpopup.classList.contains('is-open')) {
            targetpopup.classList.remove('is-open');
        } else {
            targetpopup.classList.add('is-open');
        }
    }

    // 
    // Solution entry handlers
    // 
    // filterKeyPresses - only allow entry of digits 
    filterKeyPresses (event) {
        if (event.key == 'Tab' || event.key == 'Delete' || event.key == 'Backspace' || 
            event.key == 'ArrowLeft' || event.key == 'ArrowRight' ||
            '123456789'.indexOf(event.key) >= 0) 
        {
            // only allow one of any digit
            if (event.target.value.indexOf(event.key) >= 0) event.preventDefault();
            return true;
        } else if (event.key == 'Enter' || event.key == 'Escape') {
            //console.debug('filterKeypress: end input on ' + event.key);
            event.target.blur();
            return true;
        }else {
            //console.debug('filterKeypress: reject ' + event.key);
            event.preventDefault();
            return false;
        }
    }
    // handleInput - changes the style to reflect a single digit or hint
    handleInput (event) {
        if (event.target.value.length <= 1) {
            event.target.classList.remove('hints'); // value input
        } else {
            event.target.classList.add('hints');    // hint input
        }
    }
    // handleCellChange - validate cell entry and tell the puzzle to update
    handleCellChange (event, ref) {
        //console.debug('handleCellChange', event, ref);
        
        // filter out any repeated digits.
        let digits = event.target.value.split('')
            .filter((v) => '123456789'.indexOf(v) >= 0) // digits only
            // .sort()
            .filter((val, idx, arr) => (arr.findIndex((e) => e === val) >= idx) );
        event.target.value = digits.join('');

        // Update the puzzle
        if (ref) {
            this.puzzle.setValueAtRef (ref, event.target.value);
        }
    }

}
