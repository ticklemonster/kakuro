////////////////////////////////////////////////////////////////////////////////
// 
// kakuro-utils.js
//
// Provides various tools to run the Sudoku game including:
// - serialize/deserialize a Kakuro puzzle into string format
// 

import { cell2indexrc, getDimensions } from './kakuro-utils.js';

export { getCombinations, solveAndRate, validateEntry };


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

// systems for solving and rating
const SOLVE_STEPS = [
    { name: 'single value',         function: findSinglesAction,    score: 1 },
    { name: 'single intersection',  function: findSingleIntersectionAction,    score: 2 },
    { name: 'cross-ref elim.',      function: reduceCombsAction,    score: 5 },
    { name: 'Naked Pairs/Triples',  function: undefined,    score: 12 },
    { name: 'Backtracking',         function: undefined,    score: 25 },
];
const SCORE_RATINGS = [
    { score: 29, rating: 'easy', description: 'Solvable almost entirely using unique partitions and single candidates.' },
    { score: 85, rating: 'medium', description: 'Requires regular cross-referencing between horizontal and vertical runs, plus simple candidate elimination.' },
    { score: 180, rating: 'hard', description: 'Demands advanced subset reasoning (e.g., locked candidates, restriction of digits across intersecting runs).' },
    { score: Infinity, rating: 'expert', description: 'Requires deep visual analysis, overlapping run math, or forced-chain trial-and-error reasoning.' },
];


// the global state for the Kakuro puzzle solver is stored privately
// the game is stored entirely in the DOM, but the solver needs to keep track of and
// solve the puzzle without showing it.
// We will keep this outside of the DOM so it's not easily inspectable
var state = {};

function getPermutations(str) {
    // Base case: if string is empty or a single character, return it in an array
    if (str.length <= 1) {
        return [str];
    }

    const permutations = [];
    for (let i = 0; i < str.length; i++) {
        const currentChar = str[i];

        // Handle duplicates: skip if the character has already been processed in this position
        if (str.indexOf(currentChar) !== i) {
            continue;
        }

        // Extract the remaining characters
        const remainingChars = str.slice(0, i) + str.slice(i + 1);

        // Recursively find permutations of the remaining characters
        const remainingPermutations = getPermutations(remainingChars);

        // Combine the current character with each permutation of the remaining string
        for (const subPermutation of remainingPermutations) {
            permutations.push(currentChar + subPermutation);
        }
    }

    return permutations;
}

function getCombinations(length, value) {
    let key = `${length}.${value}`;
    // console.debug(`DEBUG: getCombinations(${length}, ${value}) = ${CLUE_COMBINATIONS.get(key)}`);
    if (CLUE_COMBINATIONS.has(key)) {
        return CLUE_COMBINATIONS.get(key).slice(0);  // return a copy of the array
    }
    return [];
}

function reduceCombinationsForValue(combinations, value) {
    return combinations.filter(comb => comb.includes(value));
}

function getPossibleValues(cell) {
    const possibleValues = new Set();

    // check each clue for this cell and ...
    cell.clues.forEach((cluekey, i) => {
        const clue = state.clues.get(cluekey);
        
        if (i == 0) {
            // get all possible values from the first clue combination
            clue.combinations.forEach(comb => {
                comb.split('').forEach(v => possibleValues.add(v));
            });
            // console.debug(`getPossibleValues: cell ${cell} possible values from clue ${cluekey} = ${Array.from(possibleValues).join(',')}`);
        } else {
            // and only keep values that are in the intersection of the previous possible values
            possibleValues.forEach(v => {
                if (!clue.combinations.some(comb => comb.includes(v))) {
                    possibleValues.delete(v);
                }
            });
            // console.debug(`getPossibleValues: cell ${cell} intersect possible values from clue ${cluekey} = ${Array.from(possibleValues).join(',')}`);
        }
    });

    // ... and remove any values that are already played in the other for the same clues
    cell.clues.forEach((cluekey, i) => {
        state.cells.forEach((otherCell, otherCellIndex) => {
            if (otherCell.clues.includes(cluekey) && otherCell.value) {
                possibleValues.delete(otherCell.value);
            }
        });
    });


    return Array.from(possibleValues);
}


// debug functions to print the current state of the internal solver
function printStateCells() {
    for (let r = 0; r < state.dimensions.rows; r++) {
        let row_str = '';
        for (let c = 0; c < state.dimensions.cols; c++) {
            if (state.cells.has(r*state.dimensions.cols + c)) {
                let cell = state.cells.get(r*state.dimensions.cols + c);
                row_str += `${cell.value || '_'} `;
            } else {
                row_str += '# ';
            }
        }
        console.debug(row_str);
    }
}

function printStateClues() {
    for (let [key, clue] of state.clues) {
        console.debug(`Clue ${key}: ${clue.value} in ${clue.length} - ${clue.combinations.join(', ')}`);
    }
}

// initialize the solve state from the current DOM state
function initSolveState(el) {
    const [rows, cols] = getDimensions(el);

    state = {
        dimensions: { rows, cols },
        clues: new Map(),   // clue indexes are cell index followed by A or D for across or down
        cells: new Map(),   // cell indexes are the index of the cell in the puzzle
    };

    // find all the clues and put them into the state object, with their current combinations
    el.querySelectorAll('.clue[data-cluevalue]').forEach(clue => {
        const clueindex = Array.from(el.childNodes).indexOf(clue.closest('.puzzleClue'));
        const cluekey = `${clueindex}${clue.classList.contains('clue-right') ? 'A' : 'D'}`;
        const cluedata = {
            value: parseInt(clue.dataset.cluevalue, 10),
            length: parseInt(clue.dataset.cluelength, 10),
            combinations: []
        };
        cluedata.combinations = getCombinations(cluedata.length, cluedata.value);
        state.clues.set(cluekey, cluedata);
    });

    // get the space cells and put them into the state object
    // if any space has a value, reduce the combinations for the clues that cover it
    el.querySelectorAll('.puzzleSpace').forEach(cell => {
        const cellindex = Array.from(el.childNodes).indexOf(cell);
        const celldata = {
            value: cell.dataset.value ? parseInt(cell.dataset.value, 10) : null,
            clues: []
        };

        // find the clues that cover this cell - across and down
        for (let i = cellindex - 1; i >= 0; i--) {
            const clue = el.childNodes[i].querySelector('.clue-right[data-cluevalue]');
            if (clue) {
                celldata.clues.push(`${i}A`);
                break;
            }
        }
        for (let i = cellindex - cols; i >= 0; i -= cols) {
            const clue = el.childNodes[i].querySelector('.clue-down[data-cluevalue]');
            if (clue) {
                celldata.clues.push(`${i}D`);
                break;
            }
        }
        state.cells.set(cellindex, celldata);

        if (celldata.value) {
            // reduce the combinations for the clues that cover this cell (if the value is set)
            for (let cluekey of celldata.clues) {
                if (state.clues.has(cluekey)) {
                    let cluedata = state.clues.get(cluekey);
                    cluedata.combinations = reduceCombinationsForValue(cluedata.combinations, celldata.value);
                }
            }
        }
    });

    // run through the cells again to set possible values from clues
    for (let cell of state.cells.values()) {
        if (!cell.value) {
            cell.possibleValues = getPossibleValues(cell);
        }
    }

    console.debug('initSolveState: state initialized', state);
    // printStateClues();
    // printStateCells();
}

// findSingleAction:
// find any cell with only one possible value based on the current state of the puzzle
function findSinglesAction() {
    if (!state.cells) initSolveState();

    for (let [cellindex, cell] of state.cells.entries()) {
        if (!cell.value) {
            if (cell.possibleValues && cell.possibleValues.length === 1) {
                const cellrow = Math.trunc(cellindex / state.dimensions.cols);
                const cellcol = cellindex % state.dimensions.cols;
                return {
                    type: 'SET-VALUE',
                    cells: [cellindex],
                    values: [cell.possibleValues[0]],
                    description: `Cell (row ${cellrow}, col ${cellcol}) must be ${cell.possibleValues[0]}`,
                    rating: 1,
                };
            } else if (!cell.possibleValues || cell.possibleValues.length === 0) {    
                console.warn(`findSinglesAction: cell ${cellindex} has no possible solutions`);
                return null;
            }
        }
    }

    return null;
}

function findSingleIntersectionAction() {
    if (!state.cells) initSolveState();

    for (let [cellindex, cell] of state.cells.entries()) {
        if (!cell.value) {
            let ca = state.clues.get(cell.clues[0]).combinations;
            let cd = state.clues.get(cell.clues[1]).combinations;

            let vals = ca.flatMap(s => s.split('')).filter(v => cd.some(d => d.includes(v)));

            // if the intersection of the two sets has only one value, then we have a single
            if (vals.length === 1) {
                const cellrow = Math.trunc(cellindex / state.dimensions.cols);
                const cellcol = cellindex % state.dimensions.cols;
                // console.debug(`  > ${vals[0]} is the only possible value for cell (row ${cellrow}, col ${cellcol})`, cell);
                return {
                    type: 'SET-VALUE',
                    cells: [cellindex],
                    values: [parseInt(vals[0], 10)],
                    description: `${vals[0]} is the only possible value for cell at (row ${cellrow}, col ${cellcol})`,
                    rating: 1,
                };
            }
        }

    }
    return null;    
}

function reduceCombsAction() {
    if (!state.cells) initSolveState();
    
    // check the unsolved cells and see if any of the clues that cover them have
    // combinations that can be elimated based on the current state of the puzzle
    // includes:
    // 1. combinations that do not include values already placed
    // 2. combinations that are not possible given possible cell values
    for (let [cluekey, clue] of state.clues.entries()) {
        const clueindex = parseInt(cluekey.slice(0, -1), 10);
        const cluedelta = cluekey.endsWith('A') ? 1 : state.dimensions.cols;
        const row = Math.trunc(clueindex / state.dimensions.cols);
        const col = clueindex % state.dimensions.cols;
        console.debug(`reduceCombsAction - checking clue ${cluekey} at ${row},${col}: ${cluedelta === 1 ? '>' : 'v'} ${clue.value} in ${clue.length}`);
        
        // find all the cells related to this clue
        let cluecells = [];
        let unsolved = 0;
        for (let c of state.cells.values()) {
            if (c.clues.includes(cluekey)) {
                cluecells.push(c);
                if (!c.value) unsolved++;
            }
        }
        if (unsolved == 0) {
            console.debug(`      already solved`);
            continue;
        }
        else if (unsolved == 1) {
            console.warn(`      only one cell remains (how are we here?)`);
            return null;
        }

        // remove any combinations that cannot be applied to the grid
        for(let i in clue.combinations) {
            const comb = clue.combinations[i];
            const perms = getPermutations(comb);
            let isPossible = false;
            for (let perm of perms) {
                // 1. check against placed values...
                if (perm.split('')
                    .every((p,j) => cluecells[j].value == p || cluecells[j].possibleValues.includes(p))
                ) {
                    // 2. check against possible values...
                    
                    isPossible = true;
                    break;
                }
            } 
            if (!isPossible) {
                console.debug(`      - combination ${comb} is NOT POSSIBLE`);

                return {
                    type: 'REDUCE',
                    cells: [cluekey],
                    values: [comb],
                    description: `Combination ${comb} is not possible for clue ${cluekey} (row ${row}, col ${col})`,
                };
                
            }
        };
            
    }

    return null;
}

function solveAndRate(el) {
    if (!el) el = document.getElementById('puzzle-grid');
    if (!el) {
        console.warn('Could not find puzzle grid to solve and rate');
        return -1;
    }
    
    // start by resetting the solve state (just to be sure)
    initSolveState(el);
    let maxStep = 0;
    let rating = 0;

    // start running through the solution options
    while ([...state.cells.values()].find(c => !c.value)) {
        // find the next action
        let action = null;
        for (let step of SOLVE_STEPS) {
            action = step.function && step.function();
            if (action) {
                if (!action.rating) action.rating = step.score;
                break;
            }
        }
        if (!action) {
            // cannot be solved!
            console.debug('solveAndRate: no more possible actions');
            printStateCells();
            return -1;
        }

        // do the action
        console.debug('    do action:', action.description);
        if (action.type === 'SET-VALUE') {
            for (let i in action.cells) {
                let cell = state.cells.get(action.cells[i]);
                cell.value = action.values[i];
                // console.debug(`            -> value=${cell.value}`);
                
                // for each clue linked to this cell
                for (let cluekey of cell.clues) {
                    let clue = state.clues.get(cluekey);
                    // 1 - remove any combinations that don't include this value
                    clue.combinations = reduceCombinationsForValue(clue.combinations, action.values[i]);
                    console.debug(`    [SET-VALUE]        -> clue ${cluekey} combinations=${clue.combinations}`);
                    
                    // 2- remove this candidate from all other cells that share this clue
                    state.cells.forEach((otherCell, otherCellIndex) => {
                        if (otherCellIndex !== action.cells[i] && !otherCell.value && otherCell.clues.includes(cluekey)) {
                            // update the possible values for this cell based on the remaining combinations for the clue
                            otherCell.possibleValues = getPossibleValues(otherCell);
                            console.debug(`            -> cell ${otherCellIndex} possible values=${otherCell.possibleValues}`);
                        }
                    });
                }
                
            }
        }
        else if (action.type === 'REDUCE') {
            action.cells.forEach((cluekey, i) => {
                console.debug(`Reduce combinations for clue ${cluekey}, ${action.values[i]} is not possible`);
                const clue = state.clues.get(cluekey);

                // remove this from the combinations
                clue.combinations = clue.combinations.filter(c => c !== action.values[i]);
                
                // update affected cells...
                state.cells.forEach((otherCell) => {
                    if (!otherCell.value && otherCell.clues.includes(cluekey)) {
                        otherCell.possibleValues = getPossibleValues(otherCell);
                    }
                });
            });
        }

        if (action.rating > maxStep) maxStep = action.rating;
        rating += action.rating;
        
    }

    // 
    console.debug(`
--------------------------------
        Puzzle solved
Hardest step ${maxStep} rating ${rating}
`);
    printStateCells();
    console.debug('--------------------------------');


    return rating;
}

function validateEntry(el) {
    const [idx, r, c] = cell2indexrc(el);
    const v = el.closest('.puzzleSpace').dataset.value;
    console.debug(`validateEntry: (row ${r}, col ${c}) with value ${v}...`, el);

    if (!v || v === '') { 
        console.debug('validateEntry: no value set'); 
        return null; 
    }
    if (!state || !state.cells || !state.cells.has(idx)) {
        console.debug('validateEntry: no solution entry to check', state);
        return null;
    }
    
    const cell = state.cells.get(idx);
    if (v === cell.value || cell.value == null) {
        console.debug('validateEntry:', (cell.value === null) ? 'unknown' : 'OK');
        return true;
    } else {
        console.debug(`validateEntry: incorrect - should be ${cell.value}`);
        return false;
    }
    
}