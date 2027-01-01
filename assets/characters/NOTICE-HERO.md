# Anatomical humanoid foundation

`js/hero-model-data.js` contains adapted graphical data from the MakeHuman
community's **hm08** asset collection, explicitly released under **CC0 1.0**.
The CC0 text is included in [CC0-1.0.txt](CC0-1.0.txt).

Pinned source repository:
https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482

Files under `makehuman/data/`:

- `3dobjs/base.obj`
- `rigs/default.mhskel`
- `rigs/default_weights.mhw`
- `targets/macrodetails/caucasian-{male,female}-young.target`
- `targets/macrodetails/universal-{male,female}-young-averagemuscle-averageweight.target`
- `targets/macrodetails/universal-{male,female}-young-maxmuscle-averageweight.target`

Asset headers identify original creator Manuel Bastioni and the subsequent
rights holders Data Collection AB, Joel Palmius and Jonas Hauquier, and explicitly
state the September 2020 CC0 release. The rig and skin-weight metadata also state
`CC0`. The upstream asset license is
[LICENSE.ASSETS.md](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.ASSETS.md).

Only graphical asset data is used. No MakeHuman application source code is
copied or bundled. The asset license is separate from the application's AGPL
license.

Emberwild adaptations: adult male/female proportions, retargeting to the existing
twenty game bones, clothed surface selection, garment fitting and UVs, curved
fingers, facial coloring, irises, eyebrows, jacket piping, a stitched baldric and
buckle, quantization and embedded compression. Body helper meshes unrelated to
the clothed game characters are not included in the shipped packet.

The clothing material atlas at `assets/textures/hero-materials.webp`, embedded
identically in `js/hero-material-data.js`, was generated specifically for
Emberwild using image generation. Hair, weapons, existing outfits, accessories
and all game logic remain Emberwild assets. No World of Warcraft models,
textures, animations or other Blizzard assets are included.

Rebuild instructions and runtime behavior: [CHARACTER_ART.md](../../docs/CHARACTER_ART.md).

The original Emberwild facial presets and runtime sculpture in
`js/face-profiles.js` add individual facial proportions over this foundation.
They do not change the pinned source assets or their CC0 provenance.
