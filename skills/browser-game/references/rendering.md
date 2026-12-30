# From a blockout to a convincing view

Begin with three true play frames at the target field of view. Choose one material the player sees close up, one moving subject and one place where depth matters. Keep the simulation and camera seed fixed across visual changes.

## Light, color and contact

Start with the sun angle, sky fill and fog. Tie the sun disk, directional shadows and reflected sky together. Keep near shadows colored by the environment. Inspect a wheel or foot on both a slope and flat ground. Check the pose and contact surface before changing shadow bias.

Use linear scene values and a single display transform. Treat color textures and numeric maps differently. The starter's `picture.js` renders to a half-float buffer and performs its own final mapping and sharpening. If replacing this with a composer, remove the old final transform. [Three.js color management](https://threejs.org/manual/en/color-management.html) and [postprocessing](https://github.com/pmndrs/postprocessing#tone-mapping)

To keep moving shadows stable, project the desired shadow center into light-space lateral axes, round each component to multiples of `coverageWidth / shadowMapWidth`, then transform back. Update that increment if resolution changes. Keep nearby off-camera casters. In a wide world, split near and far coverage and update the far map less often.

## Ground at speed

A 2048-pixel texture across 4 m resolves about 2 mm per texel before filtering. Look down the path at a grazing angle. Combine broad soil or stain variation with a smaller grain layer. Use mesh geometry where a stone changes a silhouette or contact. Fade procedural detail before aliasing. For a world-space repeating feature of width `size`, attenuate it in the fragment shader.

```glsl
float footprint = max(length(dFdx(worldPos)), length(dFdy(worldPos)));
float detail = 1.0 - smoothstep(0.3, 0.9, footprint / size);
```

Check the same patch over consecutive frames for crawling. Vary scale and orientation in coherent groups. A cinematic effect that hides a braking marker needs a smaller radius, lower intensity or a separate replay camera.

## Forests and distant detail

1. Generate a small species family, for example with [EZ Tree](https://github.com/dgreenheck/ez-tree). Vary height, color and density by soil moisture, slope and shared patches. Keep the travel corridor and sight lines open.
2. Sort placements into spatial cells, frustum-test cells and draw visible instances grouped by model and level of detail. Preserve nearby shadow casters behind the player. Test counts at the densest turn so a full buffer cannot silently erase the closest trees.
3. Keep the crown silhouette at distance. Try fewer branch rings, then impostors for distant forests. Match apparent area across transitions. Preserve leaf coverage in smaller mips. Simplify motion as it drops below a pixel.
4. Share wind direction, time and gust phase across trunks, leaf tips, cloth and rustle. Weight displacement by height and repeat the same deformation in depth and shadow passes. Inspect silhouettes against the bright sky.
5. Render a diagnostic pass with sky, fog and UI separately disabled. If the route disappears, fix shape or value contrast before adding more surface detail.
