#include "BeaconDriftGameMode.h"

#if WITH_DEV_AUTOMATION_TESTS
#include "Misc/AutomationTest.h"

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FBeaconDriftFinish, "BeaconDrift.Rules.Finish",
    EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)

bool FBeaconDriftFinish::RunTest(const FString& Parameters)
{
    BeaconDrift::FRun Run;
    Run.Confirm();
    for (const BeaconDrift::FGate& Gate : BeaconDrift::Gates)
    {
        for (int32 Press = 0; Press < 2; ++Press) Run.Steer(Gate.BeaconLane - Run.Lane);
        for (int32 T = Run.Tick; T < Gate.CrossingTick; ++T) Run.Step();
    }
    TestTrue(TEXT("Pilot reaches the finish"), Run.Phase == BeaconDrift::EPhase::Won);
    TestEqual(TEXT("One pickup per gate"), Run.Beacons, BeaconDrift::GateCount);
    TestEqual(TEXT("No damage"), Run.Hull, BeaconDrift::InitialHull);
    return true;
}

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FBeaconDriftRestart, "BeaconDrift.Rules.Restart",
    EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)

bool FBeaconDriftRestart::RunTest(const FString& Parameters)
{
    BeaconDrift::FRun Run;
    Run.Confirm();
    Run.TogglePause();
    Run.Advance(0.1);
    TestEqual(TEXT("Pause stops the clock"), Run.Tick, 0);
    Run.TogglePause();
    for (int32 T = 0; T < 1500; ++T) Run.Step();
    TestTrue(TEXT("Ignoring mines loses"), Run.Phase == BeaconDrift::EPhase::Lost);
    TestEqual(TEXT("Hull bottoms out at zero"), Run.Hull, 0);
    Run.Confirm();
    TestEqual(TEXT("Reset hull"), Run.Hull, BeaconDrift::InitialHull);
    TestEqual(TEXT("Reset gate"), Run.NextGate, 0);
    return true;
}

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FBeaconDriftWiring, "BeaconDrift.Framework.DefaultClasses",
    EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)

bool FBeaconDriftWiring::RunTest(const FString& Parameters)
{
    const ABeaconDriftGameMode* Mode = GetDefault<ABeaconDriftGameMode>();
    TestTrue(TEXT("Player controller"), Mode->PlayerControllerClass.Get() == ABeaconDriftController::StaticClass());
    TestTrue(TEXT("HUD"), Mode->HUDClass.Get() == ABeaconDriftHUD::StaticClass());
    return true;
}
#endif
