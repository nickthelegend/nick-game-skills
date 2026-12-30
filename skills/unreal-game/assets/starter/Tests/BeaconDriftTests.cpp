#include "../Plugins/BeaconDrift/Source/BeaconDrift/Public/BeaconDriftRules.h"
#include <cstdio>
#include <cstdlib>
#include <initializer_list>

namespace
{
    using namespace BeaconDrift;

    void Require(bool Pass, const char* Message)
    {
        if (Pass) return;
        std::fprintf(stderr, "FAIL: %s\n", Message);
        std::exit(EXIT_FAILURE);
    }

    void ChooseLane(FRun& Run, int Target)
    {
        for (int I = 0; I < 2 && Run.Lane != Target; ++I) Run.Steer(Target - Run.Lane);
        Require(Run.Lane == Target, "two direction presses reach any lane");
    }

    void TestOutcomes()
    {
        for (const int Desired : { 0, Goal - 1, Goal, GateCount })
        {
            FRun Run;
            Run.Confirm();
            for (int I = 0; I < GateCount; ++I)
            {
                const FGate& Gate = Gates[I];
                const int SafeLane = 3 - Gate.BeaconLane - Gate.MineLane;
                ChooseLane(Run, I < Desired ? Gate.BeaconLane : SafeLane);
                while (Run.Tick < Gate.CrossingTick && Run.Phase == EPhase::Flying) Run.Step();
                Require(Run.NextGate == I + 1, "each gate resolves once at its crossing");
            }
            Require(Run.Phase == (Desired >= Goal ? EPhase::Won : EPhase::Lost), "goal boundary");
            Require(Run.Beacons == Desired && Run.Hull == InitialHull, "beacons and hull are separate");
            Run.Advance(0.1);
            Require(Run.Tick == Gates[GateCount - 1].CrossingTick, "terminal maps freeze");
            Run.Confirm();
            Require(Run.Beacons == 0 && Run.Tick == 0 && Run.Hull == InitialHull &&
                Run.NextGate == 0 && Run.LastHit == EHit::None, "replay resets feedback and counters");
        }
    }

    void TestInput()
    {
        FRun Run;
        Run.Advance(2.0);
        Run.Steer(1);
        Require(Run.Tick == 0 && Run.Lane == 1, "ready state ignores movement");
        Run.Confirm();
        Run.Advance(2.0);
        Require(Run.Tick == 6, "stall cost is bounded");
        Run.Steer(-1);
        Run.Steer(-1);
        Require(Run.Lane == 0, "left edge");
        Run.TogglePause();
        Run.Steer(1);
        Run.Advance(1.0);
        Run.Step();
        Require(Run.Tick == 6 && Run.Lane == 0, "pause freezes input and clock");
        Run.TogglePause();
        Run.Steer(1);
        Run.Steer(1);
        Run.Steer(1);
        Require(Run.Lane == 2, "right edge");
        Run.Restart();
        Require(Run.Lane == 1 && Run.Remainder == 0.0, "restart after steering");
    }

    void TestRates()
    {
        for (const int Hz : { 30, 47, 60, 90, 144 })
        {
            FRun Run;
            Run.Confirm();
            for (int Frame = 0; Frame < Hz * 24; ++Frame) Run.Advance(1.0 / Hz);
            Require(Run.Phase == EPhase::Lost && Run.Hull == 0 && Run.Tick == 660 &&
                Run.Beacons == 3 && Run.LastHit == EHit::Mine, "idle run loses at the same tick");
            Run.Confirm();
            for (int Frame = 0; Frame < Hz * 24 && Run.Phase == EPhase::Flying; ++Frame)
            {
                ChooseLane(Run, Gates[Run.NextGate].BeaconLane);
                Run.Advance(1.0 / Hz);
            }
            Require(Run.Phase == EPhase::Won && Run.Beacons == GateCount &&
                Run.Tick == Gates[GateCount - 1].CrossingTick, "a steering pilot can clear every gate");
        }
    }
}

int main()
{
    TestOutcomes();
    TestInput();
    TestRates();
    std::puts("Beacon Drift: goal boundaries, controls, restart, idle loss and perfect replay at five display rates passed.");
    return EXIT_SUCCESS;
}
