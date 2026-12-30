# Working style briefs

Fill the following in a few lines. Pin it next to a capture of the playable scene. Choose one recipe as a starting point or derive the rules from user-provided art.

```text
Action / camera / smallest projected actor size
First read → second read → detail for someone who stops
Material, palette roles, edge treatment and light direction
One motion tied to input, one to the environment
Visual cue that survives low quality, mute and reduced motion
Shot that could disprove the direction
```

## Realistic 3D · tidal causeway

A shoulder-height chase camera approaches a road that floods from the sides. Frame the pale gap between dark basalt columns, then reveal the waterline on the inside turn. Put scale cues at known intervals, like knee-high guide posts with old tide marks. Use one sky and sun for water, rock and vehicle. Birds touching down and spray blowing inland share the wind.

Separate materials by highlight shape. Wet stone catches a narrow sky reflection across the upper faces. Dry grit breaks that reflection along the crown of the road. Reserve moving white foam for the advancing edge. Play into the brightest reflection and check the boundary remains visible from braking distance. See [production](production.md) for texture density and filtering.

## Painterly 2D · orchard on a slope

A small beekeeper runs across cream ledges under indigo pear trees. Build the hills as broad overlapping washes. Keep paper tooth in the paint and leave sky gaps behind the head and hands. Shadowed trunks become a connected mass. A few warm cut pears show the route. Paint the grass on the sides of each ledge, exposing a continuous top edge that matches the collision line.

Scroll slowly past the most detailed tree. The wash should move with its layer, the landing edge should remain crisp, and no background branch should resemble a platform. Check the parallax layers at both extremes of the camera.

## Stylized 3D · kiln village

Make the town from squat cylinders, chipped wedges and tapered chimneys. Model broad bevels to catch a strip of warm light. Use restrained clay variation and two or three large light families. Reserve the tallest taper and a triangular opening for active kilns. Each fires with a brief inward breath, an expanding arc, then drifting ash. Keep the dangerous part of the arc solid and timed to the hit window.

Spin the camera around a kiln. Its opening must still read against the next building, and a shadow boundary must never mimic the danger arc. Test the silhouette before adding seams or scratches.

## Pixel art · night market

Start with a grid that makes the action legible. At a sample 320 × 180 internal resolution a 24 px courier has room for a light helmet stripe, a square satchel and distinct limbs. Use large clusters for silhouettes, shared shadow hues for stalls and one bright broken ring for deliveries. Draw key poses first. Preserve the same foot pivot across idle, run and brake frames.

Round in camera-relative space when drawing. Keep simulation coordinates continuous. Prefer nearest sampling with integer scaling when space allows. Adapt the visible area or letterbox if intermediate scales cause crawling. Pan one pixel per frame over the busiest sign and check the courier’s outline stays intact.

## Vector · orbital salvage

Give the ship a wedge nose, safe docks an open arc and debris a closed faceted perimeter. Repeat arc geometry in the fuel gauge. Let high-speed trails taper opposite velocity. Stop the trail short of the nose so heading survives a turn. Keep stroke weights consistent in screen space when zooming.

Run the smallest ship through an overlapping dock and obstacle. Their shapes should carry their different meanings without hue, glow or movement.

## Reusable requests

**For a 2D artist or image tool**

> Paint an original [asset] for [action]. Match [perspective, facing, light] and these palette roles [roles]. It appears [size] on screen against [background]. Emphasize [silhouette feature] and leave [space] clear for [interaction]. Deliver [dimensions, transparency, separate layers]. Keep type, UI and cast shadows separate so they can move independently.

For sprite sheets, specify cell size, frame count, common pivot and pose sequence. Inspect the actual slices over dark and light backgrounds. Correct drift and edge halos before packing the atlas.

**For a 3D artist or a connected modeling tool**

> Build [prop] at [physical dimensions], with [attachment point] at its pivot. It is first seen from [distance, angle] and reaches [projected size]. Spend geometry on [silhouette, moving joints]. Preserve [named nodes] for animation. Use [material families] with wear where [physical contact] occurs. Return an editable source, runtime export and a scale check beside [known object].

**For a visual review**

> Compare these two frames at the same decision. Mark the first thing you see, the path of the next input, and any shape you mistake for an obstacle. Pick the smallest change that would help. Give a repeatable camera position and a condition that would show the change failed.
