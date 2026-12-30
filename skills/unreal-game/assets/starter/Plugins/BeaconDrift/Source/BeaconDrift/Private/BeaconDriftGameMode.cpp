#include "BeaconDriftGameMode.h"
#include "GameFramework/Pawn.h"
#include "InputCoreTypes.h"

ABeaconDriftGameMode::ABeaconDriftGameMode()
{
    // Standalone map. The ship and course are drawn in screen space.
    DefaultPawnClass = APawn::StaticClass();
    PlayerControllerClass = ABeaconDriftController::StaticClass();
    HUDClass = ABeaconDriftHUD::StaticClass();
}

void ABeaconDriftController::StartOrResumeRun() { Run.Confirm(); }
void ABeaconDriftController::ChangeDriftLane(int32 Direction) { Run.Steer(Direction); }
void ABeaconDriftController::ToggleRunPause() { Run.TogglePause(); }
void ABeaconDriftController::RestartRun() { Run.Restart(); }

void ABeaconDriftController::PlayerTick(float DeltaTime)
{
    Super::PlayerTick(DeltaTime);
    if (!IsLocalController()) return;

    if (bUseBuiltInKeys)
    {
        if (WasInputKeyJustPressed(EKeys::R)) RestartRun();
        else if (WasInputKeyJustPressed(EKeys::P) || WasInputKeyJustPressed(EKeys::Gamepad_Special_Right))
            ToggleRunPause();
        else if (WasInputKeyJustPressed(EKeys::SpaceBar) || WasInputKeyJustPressed(EKeys::Gamepad_FaceButton_Bottom))
            StartOrResumeRun();

        const bool bLeft = WasInputKeyJustPressed(EKeys::Left) || WasInputKeyJustPressed(EKeys::A) ||
            WasInputKeyJustPressed(EKeys::Gamepad_DPad_Left);
        const bool bRight = WasInputKeyJustPressed(EKeys::Right) || WasInputKeyJustPressed(EKeys::D) ||
            WasInputKeyJustPressed(EKeys::Gamepad_DPad_Right);
        if (bLeft != bRight) ChangeDriftLane(bLeft ? -1 : 1);
    }

    const int PreviousGate = Run.NextGate;
    Run.Advance(DeltaTime);
    if (PreviousGate != Run.NextGate)
    {
        OnGatePassed(Run.LastHit == BeaconDrift::EHit::Beacon, Run.LastHit == BeaconDrift::EHit::Mine, Run.Hull);
    }
}
