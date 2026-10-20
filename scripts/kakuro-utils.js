////////////////////////////////////////////////////////////////////////////////
// 
// kakuro-utils.js
//
// Provides various tools to run the Sudoku game including:
// - serialize/deserialize a Kakuro puzzle into string format
// 

export { 
    createEmptyPuzzle, serializeKakuro, deserializeKakuro, validatePuzzle,
    getCombinations, resetHints, updatePencilmarks, validateEntry, 
    cell2indexrc 
};

const CLUE_COMBINATIONS = new Map([
    ['2.3', ['12']],
    ['2.4', ['13']],
    ['2.5', ['14', '23']],
    ['2.6', ['15', '24']],
    ['2.7', ['16', '25', '34']],
    ['2.8', ['17', '26', '35']],
    ['2.9', ['18', '27', '36', '45']],
    ['2.10', ['19', '28', '37', '46']],
    ['2.11', ['29', '38', '47', '56']],
    ['2.12', ['39', '48', '57']],
    ['2.13', ['49', '58', '67']],
    ['2.14', ['59', '68']],
    ['2.15', ['69', '78']],
    ['2.16', ['79']],
    ['2.17', ['89']],
    ['3.6', ['123']],
    ['3.7', ['124']],
    ['3.8', ['125', '134']],
    ['3.9', ['126', '135', '234']],
    ['3.10', ['127', '136', '145', '235']],
    ['3.11', ['128', '137', '146', '236', '245']],
    ['3.12', ['129', '138', '147', '156', '237', '246', '345']],
    ['3.13', ['139', '148', '157', '238', '247', '256', '346']],
    ['3.14', ['149', '158', '167', '239', '248', '257', '347', '356']],
    ['3.15', ['159', '168', '249', '258', '267', '348', '357', '456']],
    ['3.16', ['169', '178', '259', '268', '349', '358', '367', '457']],
    ['3.17', ['179', '269', '278', '359', '368', '458', '467']],
    ['3.18', ['189', '279', '369', '378', '459', '468', '567']],
    ['3.19', ['289', '379', '469', '478', '568']],
    ['3.20', ['389', '479', '569', '578']],
    ['3.21', ['489', '579', '678']],
    ['3.22', ['589', '679']],
    ['3.23', ['689']],
    ['3.24', ['789']],
    ['4.10', ['1234']],
    ['4.11', ['1235']],
    ['4.12', ['1236', '1245']],
    ['4.13', ['1237', '1246', '1345']],
    ['4.14', ['1238', '1247', '1256', '1346', '2345']],
    ['4.15', ['1239', '1248', '1257', '1347', '1356', '2346']],
    ['4.16', ['1249', '1258', '1267', '1348', '1357', '1456', '2347', '2356']],
    ['4.17', ['1259', '1268', '1349', '1358', '1367', '1457', '2348', '2357', '2456']],
    ['4.18', ['1269', '1278', '1359', '1368', '1458', '1467', '2349', '2358', '2367', '2457', '3456']],
    ['4.19', ['1279', '1369', '1378', '1459', '1468', '1567', '2359', '2368', '2458', '2467', '3457']],
    ['4.20', ['1289', '1379', '1469', '1478', '1568', '2369', '2378', '2459', '2468', '2567', '3458', '3467']],
    ['4.21', ['1389', '1479', '1569', '1578', '2379', '2469', '2478', '2568', '3459', '3468', '3567']],
    ['4.22', ['1489', '1579', '1678', '2389', '2479', '2569', '2578', '3469', '3478', '3568', '4567']],
    ['4.23', ['1589', '1679', '2489', '2579', '2678', '3479', '3569', '3578', '4568']],
    ['4.24', ['1689', '2589', '2679', '3489', '3579', '3678', '4569', '4578']],
    ['4.25', ['1789', '2689', '3589', '3679', '4579', '4678']],
    ['4.26', ['2789', '3689', '4589', '4679', '5678']],
    ['4.27', ['3789', '4689', '5679']],
    ['4.28', ['4789', '5689']],
    ['4.29', ['5789']],
    ['4.30', ['6789']],
    ['5.15', ['12345']],
    ['5.16', ['12346']],
    ['5.17', ['12347', '12356']],
    ['5.18', ['12348', '12357', '12456']],
    ['5.19', ['12349', '12358', '12367', '12457', '13456']],
    ['5.20', ['12359', '12368', '12458', '12467', '13457', '23456']],
    ['5.21', ['12369', '12378', '12459', '12468', '12567', '13458', '13467', '23457']],
    ['5.22', ['12379', '12469', '12478', '12568', '13459', '13468', '13567', '23458', '23467']],
    ['5.23', ['12389', '12479', '12569', '12578', '13469', '13478', '13568', '14567', '23459', '23468', '23567']],
    ['5.24', ['12489', '12579', '12678', '13479', '13569', '13578', '14568', '23469', '23478', '23568', '24567']],
    ['5.25', ['12589', '12679', '13489', '13579', '13678', '14569', '14578', '23479', '23569', '23578', '24568', '34567']],
    ['5.26', ['12689', '13589', '13679', '14579', '14678', '23489', '23579', '23678', '24569', '24578', '34568']],
    ['5.27', ['12789', '13689', '14589', '14679', '15678', '23589', '23679', '24579', '24678', '34569', '34578']],
    ['5.28', ['13789', '14689', '15679', '23689', '24589', '24679', '25678', '34579', '34678']],
    ['5.29', ['14789', '15689', '23789', '24689', '25679', '34589', '34679', '35678']],
    ['5.30', ['15789', '24789', '25689', '34689', '35679', '45678']],
    ['5.31', ['16789', '25789', '34789', '35689', '45679']],
    ['5.32', ['26789', '35789', '45689']],
    ['5.33', ['36789', '45789']],
    ['5.34', ['46789']],
    ['5.35', ['56789']],
    ['6.21', ['123456']],
    ['6.22', ['123457']],
    ['6.23', ['123458', '123467']],
    ['6.24', ['123459', '123468', '123567']],
    ['6.25', ['123469', '123478', '123568', '124567']],
    ['6.26', ['123479', '123569', '123578', '124568', '134567']],
    ['6.27', ['123489', '123579', '123678', '124569', '124578', '134568', '234567']],
    ['6.28', ['123589', '123679', '124579', '124678', '134569', '134578', '234568']],
    ['6.29', ['123689', '124589', '124679', '125678', '134579', '134678', '234569', '234578']],
    ['6.30', ['123789', '124689', '125679', '134589', '134679', '135678', '234579', '234678']],
    ['6.31', ['124789', '125689', '134689', '135679', '145678', '234589', '234679', '235678']],
    ['6.32', ['125789', '134789', '135689', '145679', '234689', '235679', '245678']],
    ['6.33', ['126789', '135789', '145689', '234789', '235689', '245679', '345678']],
    ['6.34', ['136789', '145789', '235789', '245689', '345679']],
    ['6.35', ['146789', '236789', '245789', '345689']],
    ['6.36', ['156789', '246789', '345789']],
    ['6.37', ['256789', '346789']],
    ['6.38', ['356789']],
    ['6.39', ['456789']],
    ['7.28', ['1234567']],
    ['7.29', ['1234568']],
    ['7.30', ['1234569', '1234578']],
    ['7.31', ['1234579', '1234678']],
    ['7.32', ['1234589', '1234679', '1235678']],
    ['7.33', ['1234689', '1235679', '1245678']],
    ['7.34', ['1234789', '1235689', '1245679', '1345678']],
    ['7.35', ['1235789', '1245689', '1345679', '2345678']],
    ['7.36', ['1236789', '1245789', '1345689', '2345679']],
    ['7.37', ['1246789', '1345789', '2345689']],
    ['7.38', ['1256789', '1346789', '2345789']],
    ['7.39', ['1356789', '2346789']],
    ['7.40', ['1456789', '2356789']],
    ['7.41', ['2456789']],
    ['7.42', ['3456789']],
    ['8.36', ['12345678']],
    ['8.37', ['12345679']],
    ['8.38', ['12345689']],
    ['8.39', ['12345789']],
    ['8.40', ['12346789']],
    ['8.41', ['12356789']],
    ['8.42', ['12456789']],
    ['8.43', ['13456789']],
    ['8.44', ['23456789']],
    ['9.45', ['123456789']],
]);

// an array of all possible clue values for a given length and sum
// each is a string of all possible digits that could occur in the combinations
const CLUE_VALUES = CLUE_COMBINATIONS.entries().map(([key, combinations]) => {
    return [...new Set(combinations.flatMap(s => s.split('')))].join('');
});

// format detection for two possible input formats
const RE_CLUEFORMAT = /^([A-Z]\d+:[A-Z]?\d*=\d+;?)+$/;
const RE_PZLFORMAT = /^[0-9,.*\/\\]+$/m;

const CLUE_RE = /^([A-Z]+)([1-9][0-9]*):([A-Z]+)([1-9][0-9]*)=([0-9]+)$/;
const REF_RE = /^([A-Z])?(\d+)?$/;
const ALL_VALUES_MASK = 0x1ff;

// systems for solving and rating
const SOLVE_STEPS = [
    { name: 'unique partitons',     function: undefined,    score: 1 },
    { name: 'hidden singles',       function: undefined,    score: 2 },
    { name: 'cross-ref elim.',      function: undefined,    score: 5 },
    { name: 'Naked Pairs/Triples',  function: undefined,    score: 12 },
    { name: 'Backtracking',         function: undefined,    score: 25 },
];
const SCORE_RATINGS = [
    { score: 29, rating: 'easy', description: 'Solvable almost entirely using unique partitions and single candidates.' },
    { score: 85, rating: 'medium', description: 'Requires regular cross-referencing between horizontal and vertical runs, plus simple candidate elimination.' },
    { score: 180, rating: 'hard', description: 'Demands advanced subset reasoning (e.g., locked candidates, restriction of digits across intersecting runs).' },
    { score: Infinity, rating: 'expert', description: 'Requires deep visual analysis, overlapping run math, or forced-chain trial-and-error reasoning.' },
];

// errors
const INVALID_CLUE_LENGTH = 'invalid-clue-length-error';
const INVALID_CLUE_VALUE = 'invalid-clue-value-error';
const INVALID_COVERAGE = 'invalid-cell-coverage-error';
const ERROR_MESSAGES = new Map([
    [INVALID_CLUE_LENGTH, 'Clues must be applied to 2-9 cells'],
    [INVALID_CLUE_VALUE, 'There are no solutions for this value and length'],
    [INVALID_COVERAGE, 'All spaces should be covered by exactly two clues'],
]);


function getCombinations(length, value) {
    let key = `${length}.${value}`;
    // console.debug(`DEBUG: getCombinations(${length}, ${value}) = ${CLUE_COMBINATIONS.get(key)}`);
    if (CLUE_COMBINATIONS.has(key)) {
        return CLUE_COMBINATIONS.get(key).slice(0);  // return a copy of the array
    }
    return [];
}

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
 * @param {*} domElement - the DOM element to insert the state (default to .puzzle-grid)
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

    if (RE_PZLFORMAT.test(puzzlestring)) {
        return deserializeKakuroPzlString(puzzlestring,domElement,cellTemplate,clueTemplate);
    }

    throw new Error('Could not read the input as a puzzle');
}

function deserializeKakuroPzlString(puzzlestring,domElement,cellTemplate,clueTemplate) {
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

    // ...and fill in the grid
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


function solveAndRate(el) {
    if (!el) el = document.getElementById('puzzle-grid');
    if (!el) {
        console.warn('Could not find puzzle grid to solve and rate');
        return -1;
    }

    // take a copy of the puzzle
    let rating = -1;


    // try to solve the puzzle and score each move:
    // unique partitons     +1
    // hidden singles       +2
    // cross-ref elim.      +5
    // Naked Pairs/Triples  +12
    // Backtracking         +25

    return -1;
}

function validatePuzzle(domElement) {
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
    let coverage = new Array(rows * cols).fill(-1);
    let errors = new Set();
    domElement.childNodes.forEach((node, i) => {
        const r = Math.trunc(i / cols);
        const c = i % cols;
        // console.debug(`   child ${i} (row ${r}, col ${c})`);
        const isSpace = node.classList.contains('puzzleSpace');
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
                
                clueL++;
                if (coverage[j] == -1) {
                    coverage[j] = 1;
                } else {
                    coverage[j]++;
                }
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
                if (coverage[j] == -1) {
                    coverage[j] = 1;
                } else {
                    coverage[j]++;
                }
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
        if (isSpace && coverage[i] < 1) {
            coverage[i] = 0;
        }
    });

    // check coverage after mapping all clues...
    coverage.forEach((v,i) => {
        if (v != -1 && v != 2) {
            console.warn(`Space at row ${Math.trunc(i / cols)}, col ${i % cols} has incorrect coverage (${v} clues)`);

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

    // Step 2: Try to solve and make sure the solution is unique

    domElement.childNodes.forEach((node, i) => {
        if (node.classList.contains('puzzleCell')) {
            resetHints(node, true);
        }
    });

    const rating = solveAndRate(domElement);
    if (rating < 0) {
        console.warn('Puzzle has no solutions');
    }

    return true;
}


/**
 * resetHints
 * - reset the mask to the combination of clue masks and related solved cells
 * -- do not overwrite any manual working => do not add possible values unless "forced"
 */
function resetHints(cell, overwrite) {
    if (overwrite === undefined || overwrite === null) overwrite = false;
       
    // add all values from all combinations for the cell clues
    const grid = cell.closest('.puzzle-grid');
    const hints = cell.querySelector('.puzzleCellHintsGrid');
    const input = cell.querySelector('.puzzleInput');
    const rows = parseInt(grid.dataset.rows);
    const cols = parseInt(grid.dataset.cols);
    const index = Array.from(cell.parentElement.children).indexOf(cell);
    const row = Math.trunc(index / rows);
    const col = index % cols;
    console.debug(`resetHints: #${index} (${col},${row})`, cell);

    if (input && input.textContent > '') {
        console.debug(`resetHints - do not set hints for cell at (${col},${row}) with value ${input.textContent}`);
        if (overwrite && hints) hints.dataset.pencilmarks = '';
        return;
    }

    if (hints.dataset.pencilmarks && hints.dataset.pencilmarks > '' && !overwrite) {
        console.debug(`resetHints - do not overwrite content in cell (${col},${row}) ${hints.dataset.pencilmarks} overwrite=${overwrite}`);
        return;
    }

    // find the clue to the left...
    let acrossvals = '123456789';
    for (let i = 0; i <= col; i++) {
        if (cell.parentElement.children[index - i].className.includes('puzzleClue')) {
            let across = cell.parentElement.children[index - i].querySelector('.clue-right[data-cluevalue]');
            if (across) {
                acrossvals = getCombinations(across.dataset.cluelength, across.dataset.cluevalue);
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
                downvals = getCombinations(down.dataset.cluelength, down.dataset.cluevalue);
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
        const value = grid.children[row*cols + c].querySelector('.puzzleInput').textContent;
        if (value > '') {
            acrossvals = acrossvals.replace(value, '');
        }
    }
    for (let c = col + 1; c < cols; c++) {
        if (!grid.children[row*cols + c].classList.contains('puzzleSpace')) {
            break;
        }
        const value = grid.children[row*cols + c].querySelector('.puzzleInput').textContent;
        if (value > '') {
            acrossvals = acrossvals.replace(value, '');
        }
    }
    for (let r = row - 1; r >= 0 ; r--) {
        if (!grid.children[r*cols + col].classList.contains('puzzleSpace')) {
            break;
        }
        const value = grid.children[r*cols + col].querySelector('.puzzleInput').textContent;
        if (value > '') {
            acrossvals = acrossvals.replace(value, '');
        }
    }
    for (let r = row + 1; r < rows; r++) {
        if (!grid.children[r*cols + col].classList.contains('puzzleSpace')) {
            break;
        }
        const value = grid.children[r*cols + col].querySelector('.puzzleInput').textContent;
        if (value > '') {
            acrossvals = acrossvals.replace(value, '');
        }
    }

    
    // get the intersection of the two sets
    let mask = '123456789'.split('').filter(c => acrossvals.includes(c) && downvals.includes(c)).join('');
    // console.debug(`resetHints: #${index} (${c},${r}) = (${acrossvals} & ${downvals}) = ${mask}`);

    // and update the pencilmarks
    cell.querySelector('.puzzleCellHintsGrid').dataset.pencilmarks = mask;
}

/**
 * updatePencilmarks - updates the pencilmarks for cells affected by a change to the given cell
 * (every cell in a connected row/col)
 * @param {*} cell 
 */
function updatePencilmarks(activecell) {
    const grid = activecell.closest('.puzzle-grid');
    const cell = activecell.closest('.puzzleSpace');
    const input = cell.querySelector('.puzzleInput');
    const [rows, cols] = getDimensions();
    const [index, row, col] = cell2indexrc(cell);
    
    console.debug('utils:updatePencilmarks', cell, row, col, input);
    if (!cell || !input) return;

    if (input.textContent > '') {
        // a value has been set - remove this item from any pencilmarks
    } else {
        // input has bee cleared - reset the pencilmarks
    }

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

function rc2ref(row, col) {
    // return a string version of this ref - UP TO 64 COLS MAX!
    const rowval = parseInt(row);
    const colval = parseInt(col);

    if (isNaN(rowval) || isNaN(colval) || rowval < 0 || colval < 0 || colval > 64)
        return undefined;

    let ref = (colval === 0 ? '_' : String.fromCharCode(64 + colval)) + rowval.toString();
    return ref;
}
function ref2rc(ref) {
    // convert from A1 to a [row,col] array format - ONE LETTER ROW NAMES ONLY
    try {
        let result = REF_RE.exec(ref);
        
        let rowval = (result[2] == undefined) ? undefined : parseInt(result[2]);
        
        if (result[2] !== undefined && isNaN(rowval))
            throw new Error('row number is not valid ' + ref);
        
        let colval = (result[1] == undefined) ? undefined : result[1].charCodeAt(0) - 64;
        if (colval !== undefined && (colval < 0 || colval > 25))
            throw new Error('col letter is not valid ' + ref);
                
        return [rowval, colval];
    }
    catch (err) {
        console.error('ref2rc error: ', err);
    }
    return [undefined, undefined];
}

// a range can  be in form "A1:A3" or "A1:3"; or "C2:F2"/"C2:F"
function refrange2rc(refrange) {
    try {
        let [ref1, ref2] = refrange.split(':');
        if (ref1 === undefined || ref2 === undefined) {
            throw new Error('invalid range', refrange);
        }

        let [r1, c1] = ref2rc(ref1);
        let [r2, c2] = ref2rc(ref2);
        if (r2 == undefined) r2 = r1;
        if (c2 == undefined) c2 = c1;

        return [r1, c1, r2, c2];
    }
    catch (err) {
        console.error('refrange2rc error: ', err);
    }

    return [undefined, undefined, undefined, undefined];
}

// a clue can  be in form "A1:A3=12" or more compactly as "A1:3=12"
function clue2rcv(cluestring) {
    try {
        let [refrange, clueval] = cluestring.split('=');
        if (refrange === undefined || clueval === undefined)
            throw new Error('invalid clue format ' + cluestring);

        let [r1, c1, r2, c2] = refrange2rc(refrange);
        let val = parseInt(clueval);

        return [r1, c1, r2, c2, val];
    }
    catch (err) {
        console.error('refrange2rc error: ', err);
    }

    return [undefined, undefined, undefined, undefined];
}



////////////////////////////////////////////////////////////////////////////////
//
// Puzzle readers 
//
/*
getUnfinishedCount() {
    // count the unfinished puzzle cells in the current grid
    let rval = 0;
    for (const row of this.grid) {
        for (const cell of row) {
            if (cell.isSpace && !cell.value) rval++;
        }
    }
    return rval;
}
getDataAt(row, col) {
    return this.grid[row][col];
}
getDataAtRef(ref) {
    const [row, col] = KakuroStore.ref2rc(ref);
    return this.getDataAt(row, col);
}
getValueAtRC(row, col) {
    return this.grid[row][col].value;
}
getValueAtRef(refstr) {
    let [row, col] = KakuroStore.ref2rc(refstr);
    return this.getValueAtRC(row, col);
}
isValidValueFor(val, row, col) {
    const valmask = 1 << (val - 1);
    return (this.grid[row][col].valuemask & valmask) > 0;
}
isValidValueForRef(val, ref) {
    const [row, col] = KakuroStore.ref2rc(ref);
    return this.isValidValueFor(val, row, col);
}
isClueAt(row, col) {
    const gridItem = this.grid[row][col];
    return !gridItem.isSpace && gridItem.clues.length > 0;
}
getAllSpaces() {
    let rval = [];
    for (const row of this.grid) {
        for (const cell of row) {
            if (cell.isSpace) rval.push(cell);
        }
    }
    return rval;
}
getAllUnfinished() {
    let rval = [];
    for (const row of this.grid) {
        for (const cell of row) {
            if (cell.isSpace && !cell.value) rval.push(cell);
        }
    }
    return rval;
}
getAllClues() {
    return this.clues;
}
getClue(name) {
    return this.clues.find(item => item.name == name);
}
*/

////////////////////////////////////////////////////////////////////////////////
//
// Puzzle updating functions
// - manage changing the state of the puzzle after changing a digit
//
/*
// recalcValueMask
// - reset the mask to the combination of clue masks and related solved cells
// - do not overwrite any manual working => do not add possible values unless "forced"
recalcValueMask(cell, overwrite) {
    // if (!cell.hasAttribute('data-valuemask') || !cell.hasAttribute('data-clues')) {
    //     console.warn('resetCellMask with invalid cell ref: ', cell);
    //     return;
    // }
    const oldmask = cell.valuemask;
    if (overwrite === null || overwrite === undefined) {
        overwrite = false;
    }
    let newmask = ALL_VALUES_MASK;
    cell.clues.forEach(clue => {
        // build a mask for all currently solved cells in this clue
        let solvedmask = 0;
        clue.cells.forEach(cell => {
            let soln = parseInt(cell.value);
            if (!isNaN(soln) && soln > 0 && soln < 10) {
                solvedmask |= (1 << (soln - 1));
            }
        });
        //console.debug('resetCellMask ' + cell.id + ': clue=' + clue.name + ' solved=' + maskToString(solvedmask));

        // reduce the mask by the clue masks
        let cluemask = 0;
        const combos = CLUE_COMBINATIONS.get(`${clue.cells.length}.${clue.value}`);
        for (const combo of combos) {
            // include this combo this combo can be met given the current solved cells ...
            const combomask = combosToMask([combo]);
            if ((combomask & solvedmask) == solvedmask) {
                cluemask |= (combomask & ~solvedmask);
            }
        }

        //console.debug('\t: clue=' + clue.name + ' results in:' + maskToString(cluemask));
        newmask &= cluemask;
    });

    // ensure we don't add back any values we eliminated, unless we really want to
    if (!overwrite) newmask &= oldmask;

    if (oldmask !== newmask) {
        cell.valuemask = newmask;
        this.dispatchEvent(new CustomEvent('update-mask', { detail: { updated: [cell] } }));
    }
}
resetAllValueMasks() {
    for (const r of this.grid) {
        for (const c of r) {
            if (c.isSpace) this.recalcValueMask(c);
        }
    }
}
setValueAtRef(ref, value) {
    //console.debug('KakuroStore.setValueAtRef', ref, value);
    const [row, col] = KakuroStore.ref2rc(ref);
    if (row == undefined || col == undefined) {
        console.warn('KakuroStore.setValueAtRef with invalid ref ', ref);
        return;
    }
    this.setValueAt(row, col, value);
}
setValueAt(row, col, value) {
    //console.debug('KakuroStore.setValueAt: ', row, col, value);
    if (!row || !col || row < 0 || col < 0 || row > this.rows || col > this.cols) {
        console.warn('KakuroStore.setValueAt with invalid rc ', row, col);
        return;
    }

    // upate only if there was a change
    const cell = this.grid[row][col];
    const oldval = cell.value;
    let newval = parseInt(value);
    console.debug('KakuroStore.setValueAt: ', cell.ref, oldval, '=>', newval);

    if (isNaN(newval) || newval < 1 || newval > 9) newval = undefined;
    if (oldval != newval) {
        cell.value = newval;
        cell.valuemask = 1 << (newval - 1);
        this.dispatchEvent(new CustomEvent('update', { detail: { updated: [cell] } }));
        //this.dispatchEvent (new CustomEvent('update-mask', { detail: { updated: [cell] }}));

        // cascade updates...
        this.recalcValueMask(cell);
        for (const clue of cell.clues) {
            for (const rcell of clue.cells) {
                if (rcell !== cell) {
                    this.recalcValueMask(rcell);
                }
            }
        }
    }

}

// Update the puzzle state by applying a solution step
applyStep(step) {
    switch (step.type) {
        case 'SOLVE':
            for (const n in step.cells) {
                this.setValueAtRef(step.cells[n].ref, step.values[n]);
            }
            break;
        case 'REDUCE':
            for (const n in step.cells) {
                // assume mask updates are valid
                step.cells[n].valuemask = step.valueMasks[n];
            }
            this.dispatchEvent(new CustomEvent('update-mask', { detail: { updated: step.cells } }));
            break;
        default:
            console.warn('KakuroStore.applyStep - unknown step type ' + step.type);
    }
}
*/



function toString() {
    let str = `${this.rows} x ${this.cols} puzzle:\n`;
    for (const r of this.grid) {
        for (const c of r) {
            str += c.isSpace ? (c.value || '.') : '#';
        }
        str += '\n';
    }
    return str;
}



function maskToString(maskval) {
    let rval = '';
    rval += (maskval & 1) ? '1' : '.';
    rval += (maskval & 2) ? '2' : '.';
    rval += (maskval & 4) ? '3' : '.';
    rval += (maskval & 8) ? '4' : '.';
    rval += (maskval & 16) ? '5' : '.';
    rval += (maskval & 32) ? '6' : '.';
    rval += (maskval & 64) ? '7' : '.';
    rval += (maskval & 128) ? '8' : '.';
    rval += (maskval & 256) ? '9' : '.';
    return rval;
}
function stringToMask(stringval) {
    let rval = 0;
    rval += (stringval.indexOf('1') >= 0) ? 1 : 0;
    rval += (stringval.indexOf('2') >= 0) ? 2 : 0;
    rval += (stringval.indexOf('3') >= 0) ? 4 : 0;
    rval += (stringval.indexOf('4') >= 0) ? 8 : 0;
    rval += (stringval.indexOf('5') >= 0) ? 16 : 0;
    rval += (stringval.indexOf('6') >= 0) ? 32 : 0;
    rval += (stringval.indexOf('7') >= 0) ? 64 : 0;
    rval += (stringval.indexOf('8') >= 0) ? 128 : 0;
    rval += (stringval.indexOf('9') >= 0) ? 256 : 0;
    return rval;
}
function combosToMask(combos) {
    let mask = 0;
    for (let combo of combos) {
        for (let digit of combo) {
            let d = parseInt(digit);
            let m = 1 << (d - 1);
            mask |= m;
        }
    }
    return mask;
}
function combosToString(combos) {
    return maskToString(combosToMask(combos));
}




////////////////////////////////////////////////////////////////////////////////
//
// Puzzle updating functions
// - manage changing the state of the puzzle after changing a digit
//
// function findDataValueEl (element) {
//     // find the element with the data value (upstream if necessary)
//     var el = element;
//     while (el && !el.hasAttribute('data-value')) {
//         el = el.parentNode;
//     }
//     if (!el) {
//         console.debug('findDataValueEl for', element, 'found no data-value');
//         return null;
//     }    

//     return el;
// }


// function getCluesForCell (cell) {
//     if (!cell.hasAttribute('data-clues')) {
//         console.warn('getCluesForCell called with invalid cell ', cell);
//         return [];
//     }

//     // get the clues linked to this element...
//     const clueids = cell.getAttribute('data-clues');
//     const rval = clues.filter(clue => clueids.indexOf(clue.name) >= 0);

//     return rval;
// }

// function findRelatedCells (element) {
//     if (element === null || element === undefined || !element.hasAttribute('data-clues')) {
//         console.debug('findRelatedCells... element is not valid ', element);
//         return [];
//     }

//     // run through all cells in related clues (except myself)
//     let relatedcells = [];
//     for (const clue of getCluesForCell(element)) {
//         for (const cell of clue.cells) {
//             if (cell !== element)   relatedcells.push(cell);
//         }
//     }

//     return relatedcells;
// }



// function addToCellMask (cell, value) {
//     if (!cell.hasAttribute('data-valuemask') || !cell.hasAttribute('data-clues')) {
//         console.warn('resetCellMask with invalid cell ref: ', cell);
//         return;
//     }
//     resetCellMask(cell);

//     // for now - save the old mask, then see if the value would be allowed.
//     // if it is, then merge the old mask with the new value (not the recalc'd)
//     // let savedmask = cell.getAttribute('data-valuemask');
//     // resetCellMask(cell);
//     // let newmask = cell.getAttribute('data-valuemask');
//     // let valuemask = (1 << (value - 1));
//     // if ((newmask & valuemask) == valuemask) {
//     //     // the value can be added.
//     //     savedmask |= valuemask;
//     //     cell.setAttribute('data-valuemask', savedmask);
//     //     showHintDigits(cell);
//     // }

// }
// function delFromCellMask (cell, value) {
//     if (!cell.hasAttribute('data-valuemask') || isNaN(parseInt(value))) {
//         console.warn('delFromCellMask with invalid cell ref or value: ', cell, value);
//         return;
//     }
//     resetCellMask(cell);

//     // let cellmask = cell.getAttribute ('data-valuemask');
//     // let valuemask = (1 << (parseInt(value) - 1));
//     // cellmask &= ~valuemask;
//     // cell.setAttribute ('data-valuemask', cellmask);
//     // showHintDigits(cell);
// }

