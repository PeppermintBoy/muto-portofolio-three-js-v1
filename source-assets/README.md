# Source 3D assets

This directory keeps the full-resolution models and textures available for
future editing without shipping them in the production site. The source
scene files refer to their local PNG and JPEG textures.

The browser-ready WebP versions live beside their models under `public/models`.
Keep the glTF image references pointed at those optimized files unless the
source textures are re-exported and recompressed. The robot and aircraft
scene buffers were packed with gltfpack 1.3 using `-cc -ce ext -ke -tr` and
the WebP texture paths. Keep the asset credits when repacking.

The Avaturn GLB is the original rigged character. The web version uses
Meshopt compression with embedded WebP textures, keeping the face at 1024px
and the hair at 512px. Use linear magnification (9729) on the hair texture.
The original mipmap setting is only valid for minification.
