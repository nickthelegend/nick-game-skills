extends SceneTree

# Run with --headless --path <starter> --script res://tests/check.gd.
const Round = preload("res://round.gd")
var failures := 0
var checks := 0

func _initialize() -> void:
	call_deferred("_exercise")

func _expect(ok: bool, condition: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		printerr("FAIL ", condition)

func _tap_key(view: Window, code: Key) -> void:
	var key := InputEventKey.new()
	key.keycode = code
	key.pressed = true
	view.push_input(key)
	key.pressed = false
	view.push_input(key)

func _click(view: Window, point: Vector2) -> void:
	var mouse := InputEventMouseButton.new()
	mouse.position = point
	mouse.button_index = MOUSE_BUTTON_LEFT
	mouse.pressed = true
	view.push_input(mouse, true)
	mouse.pressed = false
	view.push_input(mouse, true)

func _exercise() -> void:
	# Fail closed if an engine script error aborts the checks before quit().
	create_timer(5.0).timeout.connect(func(): printerr("FAIL timeout"); quit(1))
	var idle := Round.new()
	idle.action()
	for i in 1300:
		idle.advance()
	_expect(idle.phase == Round.Phase.LOST and idle.lives == 0, "idle run loses")
	var ended := idle.tick
	idle.advance()
	_expect(idle.tick == ended, "end state is stable")
	idle.action()
	_expect(idle.tick == 0 and idle.fruit == 0 and idle.lives == Round.HULL, "retry clears previous run")

	var late := Round.new()
	late.action()
	for i in Round.TIMES[0] - 5:
		late.advance()
	late.action()
	for i in 5:
		late.advance()
	_expect(late.fruit == 0 and late.lives == Round.HULL - 1, "mid-crossing misses the fruit")
	_expect(late.advance() == 0 and late.lives == Round.HULL - 1, "no repeated contact on the next tick")

	# Use the real scene, controls and motion. Advance ticks explicitly for deterministic input.
	var game := preload("res://main.tscn").instantiate()
	root.add_child(game)
	game.set_physics_process(false)
	var run: Round = game.run
	_expect(game.get_node("Action").text == "Launch", "title action")
	_tap_key(root, KEY_SPACE)
	_expect(run.phase == Round.Phase.PLAYING, "keyboard launch")
	_click(root, game.get_node("Pause").get_global_rect().get_center())
	_expect(run.phase == Round.Phase.PAUSED and run.target == 0, "pause button consumes click")
	game._physics_process(1.0 / 60)
	_expect(run.tick == 0, "pause freezes simulation")
	_tap_key(root, KEY_P)
	_expect(run.phase == Round.Phase.PLAYING, "resume")
	_click(root, root.get_visible_rect().size / 2)
	_expect(run.target == 1, "pointer switches lane")
	_tap_key(root, KEY_R)
	_expect(run.target == 0 and run.tick == 0, "restart in play")

	for i in Round.TIMES.size():
		var gate_time: int = Round.TIMES[i]
		if run.target != Round.FRUIT[i]:
			_tap_key(root, KEY_SPACE)
		for j in gate_time - run.tick:
			game._physics_process(1.0 / 60)
		_expect(run.fruit == i + 1, "gate %d scored once" % (i + 1))
	_expect(run.phase == Round.Phase.WON and run.lives == Round.HULL, "perfect harvest")
	_expect(game.get_node("Action").text == "Fly again", "win screen visible")
	_click(root, game.get_node("Action").get_global_rect().get_center())
	_expect(run.phase == Round.Phase.PLAYING and run.tick == 0 and run.fruit == 0, "button replay")
	game.notification(Node.NOTIFICATION_APPLICATION_FOCUS_OUT)
	_expect(run.phase == Round.Phase.PAUSED, "focus loss pauses")
	game.queue_free()
	print("Orbit Orchard: %d checks, %d failures" % [checks, failures])
	quit(1 if failures else 0)
