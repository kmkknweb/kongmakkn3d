# ศาลาฟ้าดิน M5.4

The standalone GLB uses metres, +Y up, +X right when facing the hall from the entrance and +Z towards the street. Its origin is at the centre of the four column axes on courtyard grade. The viewer places this at (14.5, 0, 46.096), about 16 m from the front edge of the steps. The deck extends farther towards the street. The separate pole is left when entering the site.

## Survey assumptions

A-05 provides the centre line, lateral column arrangement and courtyard markings. Scaling the drawing gives about 4 m between support axes. The unidentified four-column detail on sheets 9 and 11 indicates 3 m instead. Verify the column span, offsets, roof heights and pole height against field measurements before dimensional use. Sculptures, curved returns, medallions and hidden faces are interpretive. The pole enamel repeats a photographed motif. Temporary bamboo, tied ribbons and portable storage items are omitted.

## Building

Use the existing project dependencies via NODE_PATH for three 0.188 and sharp 0.35. For the private survey inputs, use the original 61 JPEGs sorted by filename from IMG20261230072419 to IMG20261230072756. Supply the required photos in an external PICTURES directory with zero-based numeric filenames, oriented upright with a 1440px long edge. Only the mapped artwork is embedded. Run from the checkout root.

```sh
node pavilion/build.cjs
node pavilion/proofs.cjs court pavilion paint pole-top heaven-pole pole-base street shrine-side crest gable incense-table altar-table exterior site
node pavilion/check.cjs
node build.cjs
```

Set LIB to the esbuild dependency directory for the final command. The published site loads the prebuilt files directly.
