////////////////////////////////////////////////////////////////////////////////
// 
// kakuro-utils.js
//
// Provides various tools to run the Sudoku game including:
// - serialize/deserialize a Kakuro puzzle into string format
// - validate a Kakuro structure (and optionally solve and rate the puzzle)
//
// 
import { getCombinations, solveAndRate } from './kakuro-solve.js';

export { createEmptyPuzzle, serializeKakuro, deserializeKakuro, validatePuzzle,
    getDimensions, cell2indexrc, updatePencilmarks, resetHints };



// an array of all possible clue values for a given length and sum
// each is a string of all possible digits that could occur in the combinations
// const CLUE_VALUES = new Map(CLUE_COMBINATIONS.entries().map(([key, combinations]) => {
//     return [key, [...new Set(combinations.flatMap(s => s.split('')))].join('')];
// }));

// format detection for two possible input formats
const RE_PZLFORMAT = /^[0-9,.*\/\\]+$/m;

// errors
const INVALID_CLUE_LENGTH = 'invalid-clue-length-error';
const INVALID_CLUE_VALUE = 'invalid-clue-value-error';
const INVALID_COVERAGE = 'invalid-cell-coverage-error';
const ERROR_MESSAGES = new Map([
    [INVALID_CLUE_LENGTH, 'Clues must be applied to 2-9 cells'],
    [INVALID_CLUE_VALUE, 'There are no solutions for this value and length'],
    [INVALID_COVERAGE, 'All spaces should be covered by exactly two clues'],
]);


function serializeKakuro(domElement) {
    if (!domElement) domElement = document.querySelector('.puzzle-grid');    let rval = '';
    if (!(domElement instanceof Element) || domElement.className !== 'puzzle-grid') {
        throw new Error('serializeKakuro: element is not a puzzle-grid');
    }

    console.error('serializeKakuro: not implemented yet');
    return null;
}

/**
 * deserialise a Kakuro puzzle and current state from a definition string
 * creates the DOM representation (used for both view and state)
 * 
 * @param {*} puzzlestring - a puzzle string in clue format (RC:RC=nn;)
 * @param {*} domElement   - the DOM element to insert the state (default to .puzzle-grid)
 * @param {*} cellTemplate - the DOM element to copy for each empty cell (default to template#cellTemplate)
 * @param {*} clueTemplate - the DO-M element to copy for each clue cell (default to template#clueTemplate)
 * 
 * @returns - an DOM element collection to be rendered
 */
function deserializeKakuro(puzzlestring, domElement, cellTemplate, clueTemplate) {
    if (!domElement) domElement = document.querySelector('.puzzle-grid');
    if (!cellTemplate) cellTemplate = document.querySelector('template#cellTemplate');
    if (!clueTemplate) clueTemplate = document.querySelector('template#clueTemplate');
    if (!(domElement instanceof Element) || domElement.className !== 'puzzle-grid') {
        throw new Error('deserializeKakuro: domElement is not a puzzle-grid');
    }
    if (!(clueTemplate instanceof Element) || !(cellTemplate instanceof Element)) {
        throw new Error('deserializeKakuro: template elements could not be found');
    }

    if (!RE_PZLFORMAT.test(puzzlestring)) {
        throw new Error('Could not read the input as a puzzle');
    }

    const lines = puzzlestring.trim().split('\n').filter(line => line.trim().length > 0);
    const grid = [];

    for (const line of lines) {
        // console.debug('PZL Decode - line:', line, ' -- looks like PZL?', RE_PZLFORMAT.test(line));
        const row = [];
        let i = 0;

        while (i < line.length) {
            if (line[i] === '*') {
                row.push({type: 'cell'});
                i++;
            } else if (line[i] === '.') {
                row.push({type: 'clue'});
                i++;
            } else if (/\d/.test(line[i])) {
                // clue value - read the whole number
                let j = i+1;
                while (j < line.length && /\d/.test(line[j])) j++;
                const num1 = parseInt(line.substring(i,j));
                i = j;

                // if there is a separator, jump over it and get the next number...
                if (i < line.length && (line[i] === '/' || line[i] === '\\')) {
                    i++;    // skip the slash and read the next number
                    let j = i+1;
                    while (j < line.length && /\d/.test(line[j])) j++;
                    const num2 = parseInt(line.substring(i,j));
                    i = j;

                    row.push({type: 'clue', down: num1, across: num2});
                } else {
                    // only one number - 
                    row.push({type: 'clue', unknown: num1 });
                }

            } else {
                // skip other characters (including the . separator)
                i++;
            }

        }
        
        grid.push(row);
    }

    // get the grid size:
    const rows = grid.length;
    const cols = grid.reduce((max,row) => Math.max(max,row.length), 0);
    console.info(`PZL format detected - ${rows}x${cols}`);
    // console.debug(grid);

    // pad any short rows
    for (let r = 0; r < grid.length; r++) {
        while (grid[r].length < cols) {
            grid[r].push({type: 'clue'});
        }
    }

    // replace the grid entries with DOM nodes
    let nodes = [];
    for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
            if (grid[r][c].type === 'cell') {
                nodes.push(cellTemplate.content.cloneNode(true).firstElementChild);
            } else {
                let n = clueTemplate.content.cloneNode(true).firstElementChild;
                if (grid[r][c].unknown) {
                    // Need to determine if this should be Across or Down
                    if (c + 1 >= grid[r].length || grid[r][c+1].type == 'clue') {
                        // cannot be across
                        grid[r][c].down = grid[r][c].unknown;
                        delete grid[r][c].unknown;
                    }
                    else if (r + 1 >= rows || grid[r+1][c].type == 'clue') {
                        // cannot be down
                        grid[r][c].across = grid[r][c].unknown;
                        delete grid[r][c].unknown;
                    }
                    else {
                        // can't determine???
                        console.warn(`deserializePZL - can't determine direction of clue at ${r},${c}`);
                    }
                }
                if (grid[r][c].across) {
                    let cluepopup = n.querySelector('.clue-right');

                    // how many cells are there??
                    let cluelength = 0;
                    while ((c+cluelength+1 < cols) && grid[r][c+1+cluelength].type === 'cell') cluelength++;
                    
                    // cluepopup.setAttribute('data-cluename', `${grid[r][c].across} in ${cluelength}`);
                    cluepopup.setAttribute('data-cluevalue', grid[r][c].across);
                    cluepopup.setAttribute('data-cluelength', cluelength);
                    // cluepopup.setAttribute('data-combinations', CLUE_COMBINATIONS.get(`${cluelength}.${grid[r][c].across}`).slice(0));
                    // cluepopup.removeAttribute('aria-hidden');
                }
                if (grid[r][c].down) {
                    let cluepopup = n.querySelector('.clue-down');
                    // how many cells are there??
                    let cluelength = 0;
                    while ((r+cluelength+1 < rows) && grid[r+cluelength+1][c].type === 'cell') cluelength++;
                    
                    // cluepopup.setAttribute('data-cluename', `${grid[r][c].down} in ${cluelength}`);
                    cluepopup.setAttribute('data-cluevalue', grid[r][c].down);
                    cluepopup.setAttribute('data-cluelength', cluelength);
                    // cluepopup.setAttribute('data-combinations', CLUE_COMBINATIONS.get(`${cluelength}.${grid[r][c].down}`).slice(0));
                    // cluepopup.removeAttribute('aria-hidden');
                }
                nodes.push(n);
            }
        }

    }
    
    // setup the grid dimesions...
    domElement.dataset.rows = rows;
    domElement.dataset.cols = cols;

    // ... fill in the grid
    domElement.replaceChildren(...nodes);

    return nodes;
}

function createEmptyPuzzle(rows, cols, domElement, cellTemplate, clueTemplate) {
    if (isNaN(parseInt(rows, 10)) || isNaN(parseInt(cols, 10))) return;

    if (!domElement) domElement = document.querySelector('.puzzle-grid');
    if (!cellTemplate) cellTemplate = document.querySelector('template#cellTemplate');
    if (!clueTemplate) clueTemplate = document.querySelector('template#clueTemplate');

    // create a set of grid nodes where the first row and col are blocks
    let nodes = [];
    for (let r = 0; r < parseInt(rows, 10); r++) {
        for (let c = 0; c < parseInt(cols, 10); c++) {
            if (r == 0 || c == 0) {
                const clue = clueTemplate.content.cloneNode(true).firstElementChild;
                clue.querySelectorAll('button.clue').forEach(b => b.tabindex = 0);
                nodes.push(clue);
            } else {
                nodes.push(cellTemplate.content.cloneNode(true).firstElementChild);
            }
        }
    }
    
    // setup the grid dimesions and render...
    domElement.dataset.rows = rows;
    domElement.dataset.cols = cols;
    domElement.replaceChildren(...nodes);

    // return the new nodes
    return nodes;
}


function validatePuzzle(domElement, shouldSolve = true) {
    if (!domElement) domElement = document.getElementById('puzzle-grid');
    if (!domElement) {
        console.warn('Could not find puzzle grid to validate');
        return false;
    }
    const rows = parseInt(domElement.dataset.rows);
    const cols = parseInt(domElement.dataset.cols);
    if (isNaN(rows) || isNaN(cols)) {
        console.warn('No sizing could be found for the puzzle (expected data-rows, data-cols)');
        return false;
    }

    // Step 1: Structural Rules Check
    // Run Length: Ensure every run has a length 2-9
    // Clue Range: Ensure every run sum S in range for its length
    // Coverage: ENsure every white space is covered by exactly two clues (warning)
    // Connectivity: Ensure all white cells form a single connected component (warning)
    
    // work through all of the cells in the puzzle.
    let errors = new Set();
    domElement.childNodes.forEach((node, i) => {
        const r = Math.trunc(i / cols);
        const c = i % cols;
        // console.debug(`   child ${i} (row ${r}, col ${c})`);
        const clueH = node.querySelector('.clue-right[data-cluevalue]');
        const clueD = node.querySelector('.clue-down[data-cluevalue]');
        // console.debug(`Validate (${c},${r}) ${isSpace?'SPACE':'CLUE'} clueH=${clueH ? clueH.dataset.cluevalue : '-'} clueD=${clueD ? clueD.dataset.cluevalue : '-'}`);

        // if this is a clue - then get the value, count the length, and keep note of each marked cell
        if (clueH) {
            let clueV = clueH.dataset.cluevalue;
            let clueL = 0;
            for (let d = c + 1; d < cols; d++) {
                let j = r*cols + d;
                if (!domElement.children[j].classList.contains('puzzleSpace')) break;
                
                // save the clue ref to the cell
                domElement.children[j].dataset.clueH = i;
                clueL++;
            }
            clueH.dataset.cluelength = clueL;

            // rule 1.
            if (clueL < 2 || clueL > 9) {
                console.warn(`Clue across at row ${r}, col ${c}: has invalid length ${clueL}`);
                clueH.setAttribute('aria-invalid', 'true');
                clueH.setAttribute('aria-describedby', INVALID_CLUE_LENGTH);
                errors.add(INVALID_CLUE_LENGTH);
            }
            if (getCombinations(clueL, clueV).length == 0) {
                console.warn(`Clue across at row ${r}, col ${c} has no valid combinations for ${clueV}-in-${clueL}`);
                clueH.setAttribute('aria-invalid', 'true');
                clueH.setAttribute('aria-describedby', INVALID_CLUE_VALUE);
                errors.add(INVALID_CLUE_VALUE);
            }
        }
        if (clueD) {
            let clueV = clueD.dataset.cluevalue;
            let clueL = 0;
            for (let s = r+1; s < rows; s++) {
                let j = s*cols + c;
                if (!domElement.children[j].classList.contains('puzzleSpace')) break;
                
                clueL++;
                // save the clue ref to the cell
                domElement.children[j].dataset.clueV = i;
            }
            clueD.dataset.cluelength = clueL;

            // rule 1.
            if (clueL < 2 || clueL > 9) {
                console.warn(`Clue down at row ${r}, col ${c}: has invalid length ${clueL}`);
                clueH.setAttribute('aria-invalid', 'true');
                clueH.setAttribute('aria-describedby', INVALID_CLUE_LENGTH);
                errors.add(INVALID_CLUE_LENGTH);
            }
            if (getCombinations(clueL, clueV).length == 0) {
                console.warn(`Clue down at row ${r}, col ${c} has no valid combinations for ${clueV}-in-${clueL}`);
                clueH.setAttribute('aria-invalid', 'true');
                clueH.setAttribute('aria-describedby', INVALID_CLUE_VALUE);
                errors.add(INVALID_CLUE_VALUE);
            }
        }

    });

    // check coverage after mapping all clues...
    domElement.childNodes.forEach((node, i) => {
        const isSpace = node.classList.contains('puzzleSpace');

        if (isSpace && (!node.dataset.clueH || !node.dataset.clueV)) {
            console.warn(`Space at row ${Math.trunc(i / cols)}, col ${i % cols} has incorrect coverage`);

            domElement.childNodes[i].setAttribute('aria-invalid', 'true');
            domElement.childNodes[i].setAttribute('aria-describedby', INVALID_COVERAGE);
            errors.add(INVALID_COVERAGE);
        }
    });

    // if there are any errors - raise any error messages and exit
    if (errors.size > 0) {
        const errorcontainer = document.getElementById('validation-errors-container');
        errorcontainer.replaceChildren();
        errors.forEach(err => {
            let d = document.createElement('div');
            d.id = err;
            d.classList.add('error-message');
            d.textContent = ERROR_MESSAGES.get(err);
            errorcontainer.appendChild(d);
        });

        return false;
    }

    //
    // Step 2: Try to solve and make sure the solution is unique
    //
    if (shouldSolve) {
        const rating = solveAndRate(domElement);
        if (rating < 0) {
            console.warn('Puzzle has no solutions');
        }
        return rating;
    }

    return true;
}


/**
 * resetHints
 * - reset the mask to the combination of clue masks and related solved cells
 * -- do not add possible values unless "overwrite" is set
 */
function resetHints(cell, overwrite) {
    if (overwrite === undefined || overwrite === null) overwrite = false;
       
    // add all values from all combinations for the cell clues
    const grid = cell.closest('.puzzle-grid');
    const rows = parseInt(grid.dataset.rows);
    const cols = parseInt(grid.dataset.cols);
    const index = Array.from(cell.parentElement.children).indexOf(cell);
    const row = Math.trunc(index / rows);
    const col = index % cols;
    
    if (overwrite) console.debug(`resetHints: #${index} (${col},${row})`, cell);

    if (cell && cell.dataset.value) {
        console.debug(`resetHints - do not set hints for cell at (${col},${row}) with value ${cell.dataset.value}`);
        cell.dataset.pencilmarks = '';
        return;
    }

    // find the clue to the left...
    let acrossvals = '123456789';
    for (let i = 0; i <= col; i++) {
        if (cell.parentElement.children[index - i].className.includes('puzzleClue')) {
            let across = cell.parentElement.children[index - i].querySelector('.clue-right[data-cluevalue]');
            if (across) {
                let played = [];
                for (let j = 0; j < across.dataset.cluelength; j++) {
                    let v = cell.parentElement.children[index - i + j + 1].dataset.value;
                    if (v) played.push(v);
                }
                
                acrossvals = getCombinations(across.dataset.cluelength, across.dataset.cluevalue)
                    .filter(cmb => played.every(v => cmb.includes(v)));
                
                let a = [...new Set(acrossvals.flatMap(s => s.split('')))].join('');
                acrossvals = a;
            }
            break;
        }
    }
    // find the clue to top...
    let downvals = '123456789';
    for (let i = 0; i <= row; i++) {
        if (cell.parentElement.children[index - i*cols].className.includes('puzzleClue')) {
            let down = cell.parentElement.children[index - i*cols].querySelector('.clue-down[data-cluevalue]');
            if (down) {
                let played = [];
                for (let j = 0; j < down.dataset.cluelength; j++) {
                    let v = cell.parentElement.children[index + (1 - i + j) * cols].dataset.value;
                    if (v) played.push(v);
                }
                downvals = getCombinations(down.dataset.cluelength, down.dataset.cluevalue)
                    .filter(cmb => played.every(v => cmb.includes(v)));

                let d = [...new Set(downvals.flatMap(s => s.split('')))].join('');
                // console.debug(`   Down clue at ${c},${r-i} = ${down.dataset.cluevalue} ${down.dataset.cluelength} = ${downvals} = ${d}`);
                downvals = d;
            }
            break;
        }
    }

    // remove any values that have already been set in connected cells
    // walk up, down, left and right as far as we can.
    // if the cell has a value, remove that from the pencilmarks
    for (let c = col - 1; c >= 0 ; c--) {
        if (!grid.children[row*cols + c].classList.contains('puzzleSpace')) {
            break;
        }
        const value = grid.children[row*cols + c].dataset.value;
        if (value > '') {
            acrossvals = acrossvals.replace(value, '');
        }
    }
    for (let c = col + 1; c < cols; c++) {
        if (!grid.children[row*cols + c].classList.contains('puzzleSpace')) {
            break;
        }
        const value = grid.children[row*cols + c].dataset.value;
        if (value > '') {
            acrossvals = acrossvals.replace(value, '');
        }
    }
    for (let r = row - 1; r >= 0 ; r--) {
        if (!grid.children[r*cols + col].classList.contains('puzzleSpace')) {
            break;
        }
        const value = grid.children[r*cols + col].dataset.value;
        if (value > '') {
            acrossvals = acrossvals.replace(value, '');
        }
    }
    for (let r = row + 1; r < rows; r++) {
        if (!grid.children[r*cols + col].classList.contains('puzzleSpace')) {
            break;
        }
        const value = grid.children[r*cols + col].dataset.value;
        if (value > '') {
            acrossvals = acrossvals.replace(value, '');
        }
    }

    
    // get the intersection of the two sets
    let mask = '123456789'.split('').filter(c => acrossvals.includes(c) && downvals.includes(c)).join('');
    // console.debug(`resetHints: #${index} (${c},${r}) = (${acrossvals} & ${downvals}) = ${mask}`);

    // and update the pencilmarks
    cell.dataset.pencilmarks = mask;
}

/**
 * updatePencilmarks - updates the pencilmarks for cells affected by a change to the given cell
 * (every cell in a connected row/col)
 * @param {*} cell 
 */
function updatePencilmarks(activecell) {
    const grid = activecell.closest('.puzzle-grid');
    const cell = activecell.closest('.puzzleSpace');
    const [rows, cols] = getDimensions();
    const [index, row, col] = cell2indexrc(cell);
    
    console.debug('utils:updatePencilmarks', cell, row, col);
    if (!cell) return;

    // walk up, down, left and right as far as we can.
    // if the cell has a value, remove that from the pencilmarks
    for (let c = col - 1; c >= 0 ; c--) {
        if (grid.children[row*cols + c].classList.contains('puzzleSpace')) {
            resetHints(grid.children[row*cols + c], true);
        } else {
            break;
        }
    }
    for (let c = col + 1; c < cols; c++) {
        if (grid.children[row*cols + c].classList.contains('puzzleSpace')) {
            resetHints(grid.children[row*cols + c], true);
        } else {
            break;
        }
    }
    for (let r = row - 1; r >= 0 ; r--) {
        if (grid.children[r*cols + col].classList.contains('puzzleSpace')) {
            resetHints(grid.children[r*cols + col], true);
        } else {
            break;
        }
    }
    for (let r = row + 1; r < rows; r++) {
        if (grid.children[r*cols + col].classList.contains('puzzleSpace')) {
            resetHints(grid.children[r*cols + col], true);
        } else {
            break;
        }
    }

}

function validateEntry(cell) {
    const [index, row, col] = cell2indexrc(cell);
    console.debug('utils:validateEntry', cell);
}

//
// Utility functions to convert row/col numbers to A1 refs...
//
function getDimensions() {
    const grid = document.getElementById('puzzle-grid');
    const rows = parseInt(grid.dataset.rows);
    const cols = parseInt(grid.dataset.cols);
    return [rows, cols];
}
function cell2indexrc(cell) {
    try {
        const grid = document.getElementById('puzzle-grid');
        const rows = parseInt(grid.dataset.rows);
        const cols = parseInt(grid.dataset.cols);
        const index = Array.from(grid.children).indexOf(cell);
        const row = Math.trunc(index / rows);
        const col = index % cols;
        return [index, row, col];
    } catch(_){
        return undefined;
    }
}



////////////////////////////////////////////////////////////////////////////////
//
// Puzzle readers 
//
function getAllSpaces() {
    return document.querySelectorAll('#puzzle-grid .puzzleSpace');
}
function getUnfinished() {
    const unfinishedSpaces = [];
    getAllSpaces().forEach(sp => {
        if (sp.dataset && !sp.dataset.value) unfinishedSpaces.push(sp);
    });

    return unfinishedSpaces;
}
function getAllClues() {
    return  document.querySelectorAll('#puzzle-grid .clue[clue-value]');
}





