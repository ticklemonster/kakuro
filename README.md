# Kakuro Helper - v2

This is a simple web app to help you edit and solve a Kakuro puzzle.

It was originally built as a simple HTML + Javascript web app as an exercise.
Many years later, I came back to try and use it from my phone and found it was 
very much designed only for desktop web, including non-responsive displays and
dependence on mouse events (like hover and drag) which don't exist on mobile.

For v2, I decided to rebuild it again in native HTML and JS, but this time
with mobile support - some responsive design elements, and touch appropriate
interactions.

## Like the original:
- It uses plain HTML, CSS and Javascript
- It uses JS modules for code separation

## Unlike the original:
- The state is stored in the DOM (not a separate object). 
  not very efficient, just done for a challenge.
- It has a responsive design using CSS
- it keeps a saved state separately for hinting and solutions (not in the DOM, to make snooping harder)

## WORK TO BE DONE
- Implement hints
- Add combination filtering after value change
- Make combination filtering an option in settings
- Finish the solver for harder puzzles
- Have the loader show a toast when a puzzle is loaded and verified / has errors
- Add auto-calculated rating to title if one is not provided with the puzzle
- Stop closing on any click in a combo (make it the x button only)?
- General code review to find overlapping concerns and try to separate
