using System;

namespace Tideglass
{
    // Invoked by both the editor command and the temporary .NET project.
    public static class CrossingChecks
    {
        static void Require(bool valid, string why)
        {
            if (!valid) throw new InvalidOperationException(why);
        }

        public static void Run()
        {
            var game = new Crossing();
            Require(!game.Apply(Command.Left) && !game.Apply(Command.Undo), "Boundary consumed a turn");
            game.Apply(Command.Right);
            Require(!game.Apply(Command.Up) && game.Turns == 1, "Reef consumed a turn");
            game.Apply(Command.Right);
            Require(game.Result == Outcome.Flooded && !game.Apply(Command.Wait), "Flood should end play");
            game.Apply(Command.Undo);
            Require(game.X == 1 && game.Danger == 2 && game.Result == Outcome.Sailing, "Undo lost tide phase");

            game.Apply(Command.Restart);
            for (int i = 0; i < 4; i++) game.Apply(Command.Up);
            Require(game.Collected == 1 && !game.HasLantern(0, 4), "Lantern still available");
            game.Apply(Command.Wait);
            Require(game.Collected == 1, "Lantern collected twice");
            game.Apply(Command.Undo);
            game.Apply(Command.Undo);
            Require(game.HasLantern(0, 4) && game.Collected == 0, "Undo lost lantern");

            game.Apply(Command.Restart);
            for (int i = 0; i < Crossing.Limit; i++) game.Apply(Command.Wait);
            Require(game.Result == Outcome.OutOfTime, "Expected timeout");
            game.Apply(Command.Restart);
            Require(!game.Apply(Command.Undo) && game.Turns == 0, "Restart retained history");

            // Reach the tower with one lantern, find the second and return.
            const string route = "RWRURRDUUUUDWLLULLRWRDRRU";
            foreach (char action in route)
            {
                var command = (Command)"URDLW".IndexOf(action);
                Require(game.Apply(command), $"Blocked route on turn {game.Turns + 1}");
            }
            Require(game.Result == Outcome.Lit && game.Collected == 2, "No win on completed route");
            Require(game.Apply(Command.Undo) && game.Result == Outcome.Sailing, "Undo after win");
            Require(game.Apply(Command.Up) && game.Result == Outcome.Lit, "Replay final move");
        }
    }
}
