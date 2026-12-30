using System.Collections.Generic;

namespace Tideglass
{
    // One turn is one accepted action. Coordinates start at the bottom left.
    public enum Command { Up, Right, Down, Left, Wait, Undo, Restart }
    public enum Outcome { Sailing, Flooded, OutOfTime, Lit }

    public sealed class Crossing
    {
        public const int Width = 5, Height = 5, Limit = 28;
        static readonly string[] Map = { "S..#*", ".#...", "...#.", ".#...", "*..#L" };
        struct State
        {
            public int X, Y, Turns, Lanterns;
            public Outcome Result;
        }

        State current;
        readonly Stack<State> history = new Stack<State>(Limit);

        public int X => current.X;
        public int Y => current.Y;
        public int Turns => current.Turns;
        public int Collected => (current.Lanterns & 1) + ((current.Lanterns >> 1) & 1);
        public Outcome Result => current.Result;
        public int Danger => 3 - Turns % 3;
        public int Following => 3 - (Turns + 1) % 3;

        public static char Tile(int x, int y) =>
            x < 0 || x >= Width || y < 0 || y >= Height ? '#' : Map[y][x];

        static int LanternBit(int x) => x == 0 ? 1 : 2;
        public bool HasLantern(int x, int y) =>
            Tile(x, y) == '*' && (current.Lanterns & LanternBit(x)) == 0;

        public bool Apply(Command command)
        {
            if (command == Command.Restart)
            {
                history.Clear();
                current = default;
                return true;
            }
            if (command == Command.Undo)
            {
                if (history.Count == 0) return false;
                current = history.Pop();
                return true;
            }
            if (Result != Outcome.Sailing) return false;

            int x = X, y = Y;
            switch (command)
            {
                case Command.Up: y++; break;
                case Command.Right: x++; break;
                case Command.Down: y--; break;
                case Command.Left: x--; break;
                case Command.Wait: break;
                default: return false;
            }
            char tile = Tile(x, y);
            if (tile == '#') return false;
            int floodColumn = Danger;
            history.Push(current);
            current.X = x;
            current.Y = y;
            current.Turns++;
            if (x == floodColumn)
            {
                current.Result = Outcome.Flooded;
                return true;
            }
            if (tile == '*') current.Lanterns |= LanternBit(x);
            if (tile == 'L' && Collected == 2) current.Result = Outcome.Lit;
            else if (Turns >= Limit) current.Result = Outcome.OutOfTime;
            return true;
        }
    }
}
