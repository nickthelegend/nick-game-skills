"""Apply the 14-second tower preset to Blender's active scene without saving or rendering."""

import bpy

scene = bpy.context.scene
render = scene.render
render.engine = "CYCLES"

scene.frame_start = 1
scene.frame_end = 840
scene.frame_step = 1
render.fps = 60
render.fps_base = 1.0
render.resolution_x = 2560
render.resolution_y = 1440
render.resolution_percentage = 100
render.pixel_aspect_x = render.pixel_aspect_y = 1.0

scene.cycles.samples = 256
scene.cycles.use_adaptive_sampling = True
scene.cycles.use_denoising = True
scene.cycles.denoiser = "OPENIMAGEDENOISE"
scene.view_settings.view_transform = "AgX"
render.use_motion_blur = True
render.motion_blur_shutter = 0.25  # A quarter frame at 60 fps exposes for 1/240 s.
