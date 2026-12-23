# Canvas Rendering

The `world` canvas draws the animated city background. Rendering is separate from the HTML interface: the HUD, instructions, bins, and action card remain regular DOM elements.

The canvas is resized for the current viewport and device pixel ratio. Keep drawing helpers small and isolate new scenery features into their own functions.
