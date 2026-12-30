extends RefCounted

# Gameplay runs at 60 ticks/second. Art and hit checks use the same gate times.
enum Phase { TITLE, PLAYING, PAUSED, WON, LOST }
const LAP := 390
const CROSSING := 12
const TIMES := [105, 210, 315, 411, 504, 589, 668, 745, 817, 886, 951, 1014, 1074, 1131, 1185]
const FRUIT := [0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0]
const HULL := 3

var phase := Phase.TITLE
var tick := 0
var gate := 0
var target := 0
var travel := 0
var fruit := 0
var lives := HULL

func restart() -> void:
	tick = 0
	gate = 0
	target = 0
	travel = 0
	fruit = 0
	lives = HULL
	phase = Phase.PLAYING

func action() -> void:
	match phase:
		Phase.TITLE, Phase.WON, Phase.LOST:
			restart()
		Phase.PAUSED:
			phase = Phase.PLAYING
		Phase.PLAYING:
			target = 1 - target

func pause() -> void:
	if phase == Phase.PLAYING:
		phase = Phase.PAUSED
	elif phase == Phase.PAUSED:
		phase = Phase.PLAYING

func advance() -> int:
	if phase != Phase.PLAYING:
		return 0
	tick += 1
	travel += signi(target * CROSSING - travel)
	if tick != TIMES[gate]:
		return 0
	# Judge the ship's actual radius at crossing. A late tap may still be in transit.
	var caught := absi(travel - FRUIT[gate] * CROSSING) <= CROSSING / 3
	gate += 1
	if caught:
		fruit += 1
	else:
		lives -= 1
	if lives == 0:
		phase = Phase.LOST
	elif gate == TIMES.size():
		phase = Phase.WON
	return 1 if caught else -1

func radius_mix() -> float:
	return float(travel) / CROSSING

static func heading(at_tick: int) -> float:
	return -PI / 2.0 + TAU * at_tick / LAP
