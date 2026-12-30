extends Control

const Round = preload("res://round.gd")
const NIGHT := Color("151630")
const CREAM := Color("fff0cf")
const GOLD := Color("ffcb60")
const INK := Color("222240")
const ROSE := Color("ff6582")
const MINT := Color("80ead7")
var run: Round
var title_font := FontVariation.new()
var flash_tick := -100
var last_result := 0

func _ready() -> void:
	title_font.base_font = ThemeDB.fallback_font
	title_font.variation_embolden = 1.25

func _draw() -> void:
	if not run:
		return
	var compact := size.x < 1.26 * size.y
	var ui := minf(size.x / 640, size.y / 960) if compact else 1.0
	var center := Vector2(size.x * 0.68, size.y * 0.51)
	var radius := minf(size.x * 0.23, size.y * 0.35)
	if compact:
		center = Vector2(size.x * 0.5, size.y * 0.53)
		radius = minf(size.x * 0.39, size.y * 0.23)
	_backdrop(center, radius)
	# A 500-unit instrument, scaled once for all world elements.
	draw_set_transform(center, 0.0, Vector2.ONE * radius / 250.0)
	_planet()
	_course()
	draw_set_transform(Vector2.ZERO)
	_copy(compact, ui)

func _backdrop(center: Vector2, radius: float) -> void:
	draw_rect(Rect2(Vector2.ZERO, size), NIGHT)
	for i in range(24, 0, -1):
		var tint := NIGHT.lerp(Color("353463"), 1.0 - float(i)/24)
		draw_circle(center, radius * (0.68 + i * 0.066), tint)
	var rng := RandomNumberGenerator.new()
	rng.seed = 8524
	for i in 185:
		var p := Vector2(rng.randf() * size.x, rng.randf() * size.y)
		var c := Color(CREAM, rng.randf_range(0.11, 0.58))
		draw_circle(p, rng.randf_range(0.65, 1.8), c)
		if i % 17 == 0:
			draw_line(p - Vector2(5, 0), p + Vector2(5, 0), c, 1.3, true)
			draw_line(p - Vector2(0, 5), p + Vector2(0, 5), c, 1.3, true)

func _planet() -> void:
	for i in 12:
		draw_circle(Vector2.ZERO, 150 - i * 2.1, Color("ff985408"))
	draw_circle(Vector2.ZERO, 122, Color("ffdf88"), true, -1, true)
	draw_circle(Vector2.ZERO, 119, Color("ed6347"), true, -1, true)
	# Sunset stripes clipped to the globe, with a shallow turbulent edge.
	for y in range(-116, 118, 4):
		var half := sqrt(118.0 * 118.0 - y * y)
		var wave := 0.5 + 0.5 * sin(y * 0.112) * sin(y * 0.051)
		var warm := Color("e74847").lerp(Color("ffbd62"), wave)
		var c := warm.lerp(Color("963453"), clampf((y + 10.0)/145, 0, 1))
		var line := PackedVector2Array()
		for j in 36:
			var x := lerpf(-half, half, j / 35.0)
			var dip := 0.0009 * (half * half - x * x)
			line.append(Vector2(x, y + dip * (0.75 + 0.22 * sin(x * 0.067 + y * 0.05))))
		draw_polyline(line, c, 5.8, true)
	draw_arc(Vector2.ZERO, 119.5, 0, TAU, 180, Color("ffbb6b"), 5.5, true)
	draw_arc(Vector2.ZERO, 119, 3.25, 5.48, 64, Color("ffea9f"), 5.0, true)
	for i in 6:
		draw_arc(Vector2.ZERO, 114 - 4 * i, 0.01 + i * 0.09, 2.64 - i * 0.21,
				70, Color("8c285140"), 5.0, true)
	# A ring crossing the globe adds depth without crossing either orbital lane.
	var ring := PackedVector2Array()
	for j in 72:
		var a := PI * j / 71
		ring.append(Vector2(149 * cos(a), 31 * sin(a)).rotated(-0.28))
	draw_polyline(ring, Color("8b355457"), 14, true)
	draw_polyline(ring, Color("ffe5a4"), 8, true)
	draw_polyline(ring, Color("fff7cd"), 2, true)

func _course() -> void:
	var heading := Round.heading(run.tick)
	for lane in 2:
		var r := lerpf(183, 250, lane)
		draw_arc(Vector2.ZERO, r, 0, TAU, 180, Color(CREAM, 0.36), 2.0, true)
		if lane == run.target:
			draw_arc(Vector2.ZERO, r, heading - 1.15, heading, 60, Color(MINT, 0.75), 3.5, true)
	for i in 72:
		var u := Vector2.from_angle(TAU * i / 72)
		draw_line(u * 267, u * (276 if i % 6 == 0 else 270), Color(CREAM, 0.32), 1.4, true)
	for gate in range(run.gate, Round.TIMES.size()):
		if Round.TIMES[gate] - run.tick > 215:
			break
		var u := Vector2.from_angle(Round.heading(Round.TIMES[gate]))
		_fruit(u * lerpf(183, 250, Round.FRUIT[gate]))
		_thorn(u * lerpf(250, 183, Round.FRUIT[gate]))
	var ship := Vector2.from_angle(heading) * lerpf(183, 250, run.radius_mix())
	var age := run.tick - flash_tick
	if age < 26:
		var tint := GOLD if last_result == 1 else ROSE
		draw_arc(ship, 20 + age * 1.35, 0, TAU, 40, Color(tint, 1.0 - age / 26.0), 3.5, true)
	# Tangent points along local +X. The fins never affect the collision point.
	var direction := heading + PI * 0.5
	_ship_piece(ship, direction, [Vector2(-10,-6), Vector2(-32,0), Vector2(-10,6)], GOLD)
	_ship_piece(ship, direction, [Vector2(-5,0), Vector2(-19,-17), Vector2(8,-8),
			Vector2(8,8), Vector2(-19,17)], MINT)
	_ship_piece(ship, direction, [Vector2(-15,-9), Vector2(3,-10), Vector2(22,0),
			Vector2(3,10), Vector2(-15,9)], CREAM)
	draw_circle(ship, 6, INK, true, -1, true)
	draw_circle(ship, 3.8, MINT, true, -1, true)

func _ship_piece(p: Vector2, angle: float, vertices: Array, c: Color) -> void:
	var points := PackedVector2Array()
	for v in vertices:
		points.append(p + v.rotated(angle))
	draw_colored_polygon(points, c)
	points.append(points[0])
	draw_polyline(points, INK, 1.8, true)

func _fruit(p: Vector2) -> void:
	draw_circle(p, 24, Color(GOLD, 0.13))
	draw_circle(p, 16, INK, true, -1, true)
	draw_circle(p, 13.5, GOLD, true, -1, true)
	draw_arc(p, 9, PI, 4.4, 12, CREAM, 3, true)
	draw_line(p + Vector2(1,-11), p + Vector2(9,-19), MINT, 5, true)

func _thorn(p: Vector2) -> void:
	var points := PackedVector2Array()
	for i in 16:
		points.append(p + Vector2.from_angle(i * TAU / 16) * (19 if i % 2 == 0 else 12))
	draw_colored_polygon(points, ROSE)
	draw_circle(p, 9, INK, true, -1, true)
	for sign_x in [-1, 1]:
		var d := Vector2(4.3 * sign_x, 4.3)
		draw_line(p - d, p + d, CREAM, 2.5, true)

func _copy(compact: bool, ui: float) -> void:
	var title: String = ["Orbit Orchard", "In flight", "Paused", "Harvest home", "Ship down"][run.phase]
	var progress := "Gates  %02d / %02d" % [run.gate, Round.TIMES.size()]
	var score := "%02d fruit     ·     %d hull" % [run.fruit, run.lives]
	if compact:
		_text(title, Vector2(0, 78 * ui), 43 * ui, CREAM, true, true)
		_text(progress + "     /     " + score, Vector2(0, 130 * ui), 22 * ui, GOLD, false, true)
		_text("Catch gold. Avoid thorns.", Vector2(0, size.y - 150 * ui), 23 * ui, MINT, false, true)
		return
	var start := Vector2(size.x * 0.063, size.y * 0.5)
	_text("O R B I T A L    H A R V E S T", start - Vector2(0, 221), 16, MINT, true)
	if run.phase == Round.Phase.TITLE:
		_text("Orbit", start - Vector2(0, 110), 85, CREAM, true)
		_text("Orchard", start - Vector2(0, 17), 85, GOLD, true)
		_text("Catch the fruit. Dodge the thorns.", start + Vector2(0, 44), 20, CREAM)
		_text("Make it through all %d gates." % Round.TIMES.size(), start + Vector2(0, 78), 20, CREAM)
	else:
		_text(title, start - Vector2(0, 117), 50, CREAM, true)
		_text(progress, start - Vector2(0, 43), 34, GOLD, true)
		_text(score, start + Vector2(0, 13), 27, CREAM)
		if run.phase == Round.Phase.PLAYING:
			_text("Match the gold lane before contact.", start + Vector2(0, 76), 19, MINT)
	_text("Space or tap   /   P pauses   /   R restarts", start + Vector2(0, 241), 16, Color("c4bfe0"))

func _text(s: String, p: Vector2, px: float, c: Color, bold := false, center := false) -> void:
	var font: Font = title_font if bold else ThemeDB.fallback_font
	draw_string(font, p, s, HORIZONTAL_ALIGNMENT_CENTER if center else HORIZONTAL_ALIGNMENT_LEFT,
			size.x if center else -1.0, roundi(px), c)
