using UnityEngine;
#if ENABLE_INPUT_SYSTEM
using UnityEngine.InputSystem;
#endif

namespace Tideglass
{
    // Scene references are populated once by the editor builder. No runtime asset lookup.
    public sealed class TideglassBoard : MonoBehaviour
    {
        public Camera View;
        public Transform Skiff;
        public Transform[] Warnings;
        public Transform[] Lanterns;
        public Transform Beacon;

        readonly Crossing game = new Crossing();
        static readonly string[] Buttons = { "Up", "Right", "Down", "Left", "Wait", "Undo", "Retry" };
        GUIStyle text;
        string status;
        float lastMove;
        Vector3 start, destination;

        public static Vector3 World(int x, int y) => new Vector3(x - 2, 0, y - 2);

        void Start()
        {
            Sync();
            Skiff.position = start = destination;
        }

        void Sync()
        {
            start = Skiff.position;
            destination = World(game.X, game.Y) + Vector3.up * .17f;
            lastMove = Time.unscaledTime;
            int danger = game.Result == Outcome.Flooded ? game.X : game.Danger;
            for (int i = 0; i < Warnings.Length; i++)
            {
                int x = i % Crossing.Width, y = i / Crossing.Width;
                if (Warnings[i]) Warnings[i].gameObject.SetActive(x == danger);
                if (Lanterns[i]) Lanterns[i].gameObject.SetActive(game.HasLantern(x, y));
            }
            Beacon.gameObject.SetActive(game.Result == Outcome.Lit);
            switch (game.Result)
            {
                case Outcome.Lit: status = "Light restored!   " + game.Turns + " moves"; break;
                case Outcome.Flooded: status = "Swept away. Undo or retry."; break;
                case Outcome.OutOfTime: status = "Dawn broke. Undo or retry."; break;
                default:
                    status = "Lights " + game.Collected + "/2    Moves left " + (Crossing.Limit - game.Turns)
                        + "    Tide " + (game.Danger + 1) + " > " + (game.Following + 1);
                    break;
            }
        }

        void Update()
        {
            Rect safe = SafeRect();
            float bar = Bar(safe);
            float rows = safe.width < 490 ? 2 : 1;
            // Reserve room for the HUD in both orientations. GUI uses a top-left origin.
            float h = Mathf.Max(1, safe.height - bar * (2 + rows));
            View.rect = new Rect(safe.x / Screen.width,
                (Screen.height - safe.yMax + bar * rows) / Screen.height,
                safe.width / Screen.width, h / Screen.height);
            View.orthographicSize = 3.05f * Mathf.Max(1f, h / safe.width);

            Command? input = ReadInput(safe);
            if (input.HasValue && game.Apply(input.Value)) Sync();
            float t = Mathf.SmoothStep(0, 1, (Time.unscaledTime - lastMove) / .16f);
            Skiff.position = Vector3.Lerp(start, destination, t) + Vector3.up * (.025f * Mathf.Sin(Time.unscaledTime * 3));
            foreach (Transform marker in Lanterns)
                if (marker && marker.gameObject.activeSelf) marker.Rotate(0, 64 * Time.unscaledDeltaTime, 0, Space.World);
        }

        static Rect SafeRect()
        {
            Rect r = Screen.safeArea;
            return new Rect(r.x, Screen.height - r.yMax, Mathf.Max(1, r.width), Mathf.Max(1, r.height));
        }

        static float Bar(Rect safe) => Mathf.Min(safe.height * .14f, Mathf.Clamp(safe.height * .075f, 46, 104));

        static Rect Button(Rect r, int i)
        {
            int cols = r.width < 490 ? 4 : 7;
            int row = i / cols;
            float height = Bar(r), width = r.width / Mathf.Min(cols, 7 - row * cols);
            return new Rect(r.x + (i % cols) * width + 2,
                r.yMax - (1 + 6 / cols - row) * height + 2, width - 4, height - 4);
        }

        static Command? ReadInput(Rect safe)
        {
            Vector2 point;
#if ENABLE_INPUT_SYSTEM
            Keyboard k = Keyboard.current;
            if (k != null)
            {
                if (k.upArrowKey.wasPressedThisFrame || k.wKey.wasPressedThisFrame) return Command.Up;
                if (k.rightArrowKey.wasPressedThisFrame || k.dKey.wasPressedThisFrame) return Command.Right;
                if (k.downArrowKey.wasPressedThisFrame || k.sKey.wasPressedThisFrame) return Command.Down;
                if (k.leftArrowKey.wasPressedThisFrame || k.aKey.wasPressedThisFrame) return Command.Left;
                if (k.spaceKey.wasPressedThisFrame) return Command.Wait;
                if (k.zKey.wasPressedThisFrame) return Command.Undo;
                if (k.rKey.wasPressedThisFrame) return Command.Restart;
            }
            var screen = Touchscreen.current;
            var mouse = Mouse.current;
            if (screen != null && screen.primaryTouch.press.wasPressedThisFrame)
                point = screen.primaryTouch.position.ReadValue();
            else if (mouse != null && mouse.leftButton.wasPressedThisFrame)
                point = mouse.position.ReadValue();
            else return null;
#elif ENABLE_LEGACY_INPUT_MANAGER
            if (Input.GetKeyDown(KeyCode.UpArrow) || Input.GetKeyDown(KeyCode.W)) return Command.Up;
            if (Input.GetKeyDown(KeyCode.RightArrow) || Input.GetKeyDown(KeyCode.D)) return Command.Right;
            if (Input.GetKeyDown(KeyCode.DownArrow) || Input.GetKeyDown(KeyCode.S)) return Command.Down;
            if (Input.GetKeyDown(KeyCode.LeftArrow) || Input.GetKeyDown(KeyCode.A)) return Command.Left;
            if (Input.GetKeyDown(KeyCode.Space)) return Command.Wait;
            if (Input.GetKeyDown(KeyCode.Z)) return Command.Undo;
            if (Input.GetKeyDown(KeyCode.R)) return Command.Restart;
            if (Input.touchCount > 0 && Input.GetTouch(0).phase == TouchPhase.Began)
                point = Input.GetTouch(0).position;
            else if (Input.GetMouseButtonDown(0)) point = Input.mousePosition;
            else return null;
#else
#error Tideglass needs either the Input System or legacy Input Manager enabled.
#endif
            point.y = Screen.height - point.y;
            for (int i = 0; i < Buttons.Length; i++)
                if (Button(safe, i).Contains(point)) return (Command)i;
            return null;
        }

        void OnGUI()
        {
            if (Event.current.type != EventType.Repaint) return;
            if (text == null)
            {
                text = new GUIStyle(GUI.skin.label) { alignment = TextAnchor.MiddleCenter, fontStyle = FontStyle.Bold };
                text.normal.textColor = Color.white;
            }
            Rect safe = SafeRect();
            float h = Bar(safe);
            var ink = new Color(.04f, .10f, .17f);
            var teal = new Color(.07f, .32f, .37f);
            var amber = new Color(.65f, .29f, .08f);
            text.fontSize = Mathf.Max(10, Mathf.RoundToInt(Mathf.Min(h * .40f, safe.width / 26)));
            Draw(new Rect(safe.x, safe.y, safe.width, h), ink, "Take both lights to the tower. Avoid X.");
            Draw(new Rect(safe.x, safe.y + h, safe.width, h), teal, status);
            for (int i = 0; i < Buttons.Length; i++)
                Draw(Button(safe, i), i < 4 ? teal : i == 4 ? amber : ink, Buttons[i]);
        }

        void Draw(Rect box, Color color, string label)
        {
            Color old = GUI.color;
            GUI.color = color;
            GUI.DrawTexture(box, Texture2D.whiteTexture);
            GUI.color = Color.white;
            GUI.Label(box, label, text);
            GUI.color = old;
        }
    }
}
