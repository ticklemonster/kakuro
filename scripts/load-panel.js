/**
 * Load-Panel
 * 
 * Implement the logic for the Load panel
 * The init() function runs automatically on import
 */

'use strict';

import { deserializeKakuro } from './kakuro-utils.js';
import { showToast } from './toast.js';

export default { init };

const ExamplesURL = '/data/examples.json';

function init() {
    console.debug('init [Load Panel]');
    const selectExamples = document.querySelector('select#examples');
    const puzzleInput = document.querySelector('textarea#puzzleInput');
    const loadButton = document.querySelector('button#loadPuzzleBtn');

    // fill in the example puzzles select list
    selectExamples.replaceChildren(new Option('- Looking for example games -', ''));
    loadExampleGames();

    loadButton.addEventListener('click',  (event) => {
        if (puzzleInput.value > '') {
            // console.debug('Load from raw text:', puzzleInput.value);
            loadPuzzle({name: 'User defined', difficulty: 'not rated', puzzle: puzzleInput.value});
        } else if (selectExamples.selectedIndex >= 0 && selectExamples.value > '') {
            // console.debug('Fetch puzzle from url:', selectExamples.value);
            const option = selectExamples.options[selectExamples.selectedIndex];
            loadPuzzle({name: option.label, puzzle: option.value});        
        } else {
            console.debug('Nothing to load');
        }

        event.preventDefault();
         
    });
}

async function loadExampleGames() {
    const selectExamples = document.querySelector('select#examples');

    try {
        // Request the example data
        const resp = await fetch(ExamplesURL);
    
        // Check if the HTTP status code is OK (200-299)
        if (!resp.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
    
        // Wait for the JSON parsing to complete
        const data = await resp.json();

        // apply the examples
        selectExamples.replaceChildren(new Option('- Select example game -', ''));
        if (Array.isArray(data)) {
            data.forEach(p => {
                selectExamples.appendChild(new Option(p.name, p.puzzle));
            });
        } else {
            console.error('Examples did not load', data);
            throw new Error('Error loading example data');
        }

        // if we are still showing a placeholder, then laod the first option
        if (document.querySelector('.placeholder')) {
            for (let option of selectExamples.options) {
                if (option.value) {
                    loadPuzzle({name: option.label, puzzle: option.value});
                    break;
                }
            }
        }
        
    } catch (error) {
        // 4. Catch network errors or errors thrown above
        console.error('Fetch failed:', error.message);
    }
}


function setPuzzleTitle(title, difficulty) {
    document.querySelector('.puzzleTitle span').replaceChildren(
        document.createTextNode(title || 'untitled')
    );
    document.querySelector('.puzzleTitle .date').replaceChildren();
    document.querySelector('.puzzleTitle .difficulty').replaceChildren(
        document.createTextNode(difficulty || '')
    );
}

function loadPuzzle({name, difficulty, puzzle}) {
    const puzzleEl = document.querySelector('.puzzle-grid');
    const cellTemplate = document.querySelector('template#cellTemplate');
    const clueTemplate = document.querySelector('template#clueTemplate');

    try {
        // load the puzzle from the string and update the view
        deserializeKakuro(puzzle, puzzleEl, cellTemplate, clueTemplate);
        setPuzzleTitle(name || 'Untitled', difficulty || 'Not rated');

        // enter play mode
        document.querySelector('button#tab-play').click();
    } catch (err) {
        console.warn('Error in the loaded Kakuro!', err);
        showToast('Unable to load puzzle: ' + err, 'error');
        // const h2 = document.createElement('h2');
        // h2.appendChild(document.createTextNode('Invalid puzzle'));
        // const p = document.createElement('p');
        // p.appendChild(document.createTextNode(err));
        // puzzleEl.replaceChildren(h2, p);
    }
}
