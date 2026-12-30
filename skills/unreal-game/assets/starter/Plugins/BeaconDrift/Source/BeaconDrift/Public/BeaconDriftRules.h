#pragma once

// Pure C++17. The viewport, the automation tests and the portable tests use this same course.
namespace BeaconDrift
{
    enum class EPhase { Ready, Flying, Paused, Won, Lost };
    enum class EHit { None, Beacon, Mine, Missed };

    struct FGate
    {
        int CrossingTick;
        int BeaconLane;
        int MineLane;
    };

    inline constexpr int TicksPerSecond = 60;
    inline constexpr int MaxStepsPerFrame = 6;
    inline constexpr int Goal = 9;
    inline constexpr int InitialHull = 3;
    // Lanes are numbered left-to-right. Each row has a safe empty lane.
    inline constexpr FGate Gates[] = {
        { 144, 1, 2 }, { 252, 0, 1 }, { 360, 1, 2 }, { 462, 2, 1 },
        { 564, 1, 0 }, { 660, 0, 1 }, { 756, 2, 0 }, { 846, 2, 1 },
        { 936, 1, 0 }, {1020, 0, 2 }, {1104, 1, 2 }, {1182, 2, 1 },
        {1260, 0, 1 }, {1332, 1, 0 }
    };
    inline constexpr int GateCount = static_cast<int>(sizeof(Gates) / sizeof(Gates[0]));

    constexpr bool ValidCourse()
    {
        if (Goal < 1 || Goal > GateCount) return false;
        int PreviousTick = 0;
        for (const FGate& Gate : Gates)
        {
            // The controller forwards a single gate event after Advance.
            if (Gate.CrossingTick - PreviousTick < MaxStepsPerFrame || Gate.BeaconLane == Gate.MineLane ||
                Gate.BeaconLane < 0 || Gate.BeaconLane > 2 || Gate.MineLane < 0 || Gate.MineLane > 2)
                return false;
            PreviousTick = Gate.CrossingTick;
        }
        return true;
    }
    static_assert(ValidCourse(), "Beacon Drift gates need distinct lanes and at least six ticks of separation.");

    struct FRun
    {
        EPhase Phase = EPhase::Ready;
        int Tick = 0;
        int Lane = 1;
        int NextGate = 0;
        int Beacons = 0;
        int Hull = InitialHull;
        int LastHitTick = 0;
        EHit LastHit = EHit::None;
        double Remainder = 0.0;

        void Restart()
        {
            *this = FRun{};
            Phase = EPhase::Flying;
        }

        void Confirm()
        {
            if (Phase == EPhase::Paused) Phase = EPhase::Flying;
            else if (Phase != EPhase::Flying) Restart();
        }

        void TogglePause()
        {
            if (Phase == EPhase::Flying) Phase = EPhase::Paused;
            else if (Phase == EPhase::Paused) Phase = EPhase::Flying;
        }

        void Steer(int Direction)
        {
            if (Phase != EPhase::Flying) return;
            if (Direction < 0 && Lane > 0) --Lane;
            if (Direction > 0 && Lane < 2) ++Lane;
        }

        void Step()
        {
            if (Phase != EPhase::Flying) return;
            ++Tick;
            const FGate& Gate = Gates[NextGate];
            if (Tick != Gate.CrossingTick) return;

            LastHitTick = Tick;
            if (Lane == Gate.BeaconLane)
            {
                ++Beacons;
                LastHit = EHit::Beacon;
            }
            else if (Lane == Gate.MineLane)
            {
                --Hull;
                LastHit = EHit::Mine;
            }
            else LastHit = EHit::Missed;

            ++NextGate;
            if (Hull == 0) Phase = EPhase::Lost;
            else if (NextGate == GateCount) Phase = Beacons >= Goal ? EPhase::Won : EPhase::Lost;
        }

        // Bound the work after a hitch. Preserve fractional ticks, discard excess wall time.
        void Advance(double Seconds)
        {
            if (Phase != EPhase::Flying || !(Seconds > 0.0)) return;
            constexpr double MaxDelta = static_cast<double>(MaxStepsPerFrame) / TicksPerSecond;
            Remainder += (Seconds > MaxDelta ? MaxDelta : Seconds) * TicksPerSecond;
            while (Phase == EPhase::Flying && Remainder + 1e-9 >= 1.0)
            {
                Remainder -= 1.0;
                Step();
            }
        }
    };
}
