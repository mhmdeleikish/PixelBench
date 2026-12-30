# PixelBench

Compare image filters on a generated landscape or a local photo and export the result as PNG.

![Example screen](preview.png)

## Run locally

Download and extract this repository. Open `index.html` in a modern browser. No build step, server, API key or internet connection is needed. Inputs stay in the current tab.

## Try it

Choose Sobel edges and increase the effect to 100% to isolate mountain boundaries. Switch to Gaussian blur for a 3×3 weighted average or Threshold for a binary luminance split at 128. Sharpen uses a five-point kernel. Mix at zero restores the original pixels.

The Canvas implementation uses clamped edges, preserves alpha, and scales large photos to a maximum side of 1200 pixels before filtering. Export resolution matches this working image.

## Implementation

Vanilla JavaScript, semantic HTML and responsive CSS. The UI lives in `index.html`, the calculations and rendering in `app.js`, and the layout in `style.css`.

## Browser tests

With Python 3.10+ installed, run these commands from the project folder.

```sh
python -m pip install playwright
python -m playwright install chromium
python test_app.py
```

The tests use a local file URL and check example results, edge cases and mobile layout. Set the optional `CHROMIUM` environment variable to use an existing Chromium executable.
