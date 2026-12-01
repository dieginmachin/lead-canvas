# Launch film

The 60 s launch film for Lead Canvas, made with [HyperFrames](https://hyperframes.heygen.com). Output: `docs/media/launch.mp4`, `poster.jpg`, `launch.vtt`.

The canvas scenes are the real product, not a mockup. `ui/final.html` is the finished Mel Bros canvas, dumped with headless Chrome. `build.py` copies its DOM and CSS into the scenes, and GSAP reveals each element the way the agents build it.

## Rebuild

1. Dump the finished canvas and measure every element. Run this after the template or `leads/mel-bros` changes:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --allow-file-access-from-files --window-size=1920,1080 --virtual-time-budget=8000 --dump-dom "file://$PWD/../docs/mel-bros/index.html?intro=0#final" > ui/final.html
```

`ui/rects.json` holds each `data-k` element's box in world coordinates. It was measured from the same page with the world transform removed.

2. Copy the lead's images: `cp ../docs/mel-bros/img/* assets/img/`.
3. Voice: `vo.json` holds the 10 lines. They were made with `npx hyperframes tts -v af_heart`, which runs Kokoro on your machine and needs `kokoro-onnx` and `soundfile` in `HYPERFRAMES_PYTHON`. The output goes to `assets/voice/NN.wav`.
4. Generate the scenes, `index.html` and the captions:

```bash
python3 -I build.py
```

5. Preview and render:

```bash
npx --yes hyperframes@0.9.91 preview
```

```bash
npx --yes hyperframes@0.9.91 render -o renders/launch-master.mp4
```

6. Web encode: `ffmpeg -i renders/launch-master.mp4 -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart ../docs/media/launch.mp4`

`SPEC.md` is the shot list. Music is `assets/bgm/piano.mp3` and the sound effects are from Pixabay (`assets/sfx/CREDITS.md`).
