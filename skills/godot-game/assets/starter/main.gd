extends Control

const Round = preload("res://round.gd")
var run := Round.new()
@onready var sky = $Sky
@onready var action: Button = $Action
@onready var pause_button: Button = $Pause

func _ready() -> void:
	sky.run = run
	action.pressed.connect(_act)
	pause_button.pressed.connect(_pause)
	resized.connect(_layout)
	_layout()
	_sync()

func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT and run.phase == Round.Phase.PLAYING:
		_pause()

func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("ui_accept"):
		_act()
	elif event.is_action_pressed("ui_cancel"):
		_pause()
	elif event is InputEventKey and event.pressed and not event.echo:
		match event.keycode:
			KEY_R:
				run.restart()
				_sync()
			KEY_P:
				_pause()
			_:
				return
	elif event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		# Touch emulates mouse in project.godot. Handling both would switch twice.
		_act()
	else:
		return
	get_viewport().set_input_as_handled()

func _act() -> void:
	var before := run.phase
	run.action()
	if before != run.phase:
		_sync()

func _pause() -> void:
	run.pause()
	_sync()

func _physics_process(_delta: float) -> void:
	if run.phase != Round.Phase.PLAYING:
		return
	var result := run.advance()
	if result != 0:
		sky.flash_tick = run.tick
		sky.last_result = result
		if run.phase != Round.Phase.PLAYING:
			_sync()
	sky.queue_redraw()

func _sync() -> void:
	action.text = ["Launch", "Switch lane", "Resume", "Fly again", "Try again"][run.phase]
	pause_button.visible = run.phase == Round.Phase.PLAYING
	if run.tick == 0:
		sky.flash_tick = -100
	sky.queue_redraw()

func _layout() -> void:
	var portrait := size.x < 1.26 * size.y
	var scale_ui := minf(size.x / 640.0, size.y / 960.0) if portrait else 1.0
	var width := 228.0 * scale_ui
	var height := 64.0 * scale_ui
	var start := Vector2(size.x * 0.063, size.y * 0.5 + 131.0)
	if portrait:
		start = Vector2((size.x - width) / 2, size.y - 110.0 * scale_ui)
	_button(action, Rect2(start, Vector2(width, height)), Color("ffcf65"), Color("161735"), scale_ui)
	_button(pause_button, Rect2(size.x - 142 * scale_ui, 24 * scale_ui, 120 * scale_ui, 50 * scale_ui),
			Color("33325b"), Color("fff0cd"), scale_ui)
	sky.queue_redraw()

func _button(button: Button, area: Rect2, fill: Color, ink: Color, ui_scale: float) -> void:
	button.add_theme_font_size_override("font_size", roundi(21 * ui_scale))
	for key in ["normal", "hover", "pressed"]:
		var style := StyleBoxFlat.new()
		style.bg_color = fill.lightened(0.15) if key == "hover" else fill
		if key == "pressed":
			style.bg_color = fill.darkened(0.13)
		style.set_corner_radius_all(roundi(16 * ui_scale))
		button.add_theme_stylebox_override(key, style)
	for key in ["font_color", "font_hover_color", "font_pressed_color"]:
		button.add_theme_color_override(key, ink)
	button.position = area.position
	button.size = area.size
