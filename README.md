# Kakuro Helper - v2

This is a simple web app to help you edit and solve a Kakuro puzzle.

It was originally built as a simple HTML + Javascript web app as an exercise.
Many years later, I came back to try and use it from my phone and found it was 
very much designed only for desktop web, including non-responsive displays and
dependence on mouse events (like hover and drag) which don't exist on mobile.

For v2, I decided to rebuild it again in native HTML and JS, but this time
with mobile support - some responsive design elements, and touch appropriate
interactions.

Like the original:
- It uses plain HTML, CSS and Javascript
- It uses JS modules for code separation

Unlike the original:
- The state is stored in the DOM (not a separate object - not very efficient,
  just a challenge)
- It has a responsive design using CSS
