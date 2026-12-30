#include "BeaconDriftGameMode.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"

// The entire playing field fits a 1280 x 720 reference frame. Drawing never steps the simulation.
void ABeaconDriftHUD::DrawHUD()
{
    Super::DrawHUD();
    const auto* Pilot = Cast<ABeaconDriftController>(GetOwningPlayerController());
    if (!Canvas || !Pilot || Canvas->SizeX <= 0 || Canvas->SizeY <= 0) return;
    const BeaconDrift::FRun& Flight = Pilot->GetDriftRun();
    const float Zoom = FMath::Min(Canvas->SizeX / 1280.f, Canvas->SizeY / 720.f);
    const float LeftEdge = (Canvas->SizeX - 1280.f * Zoom) * 0.5f;
    const float TopEdge = (Canvas->SizeY - 720.f * Zoom) * 0.5f;

    const FLinearColor Ink(.008f, .009f, .035f);
    const FLinearColor Haze(.055f, .028f, .15f);
    const FLinearColor Grid(.15f, .07f, .42f);
    const FLinearColor Cyan(.18f, .97f, .95f);
    const FLinearColor Coral(1.f, .09f, .18f);
    const FLinearColor Sand(1.f, .72f, .27f);
    const FLinearColor White(.92f, .91f, 1.f);
    const auto Box = [&](float X, float Y, float W, float H, FLinearColor C) {
        DrawRect(C, LeftEdge + X * Zoom, TopEdge + Y * Zoom, W * Zoom, H * Zoom);
    };
    const auto Line = [&](float X, float Y, float X2, float Y2, FLinearColor C, float W) {
        DrawLine(LeftEdge + X * Zoom, TopEdge + Y * Zoom, LeftEdge + X2 * Zoom,
            TopEdge + Y2 * Zoom, C, W * Zoom);
    };
    const auto Label = [&](const FString& Words, float X, float Y, float Height, FLinearColor C) {
        UFont* Face = UEngine::GetLargeFont();
        if (!Face) return;
        float W = 0.f;
        float H = 0.f;
        GetTextSize(Words, W, H, Face, 1.f);
        const float Factor = Height / FMath::Max(1.f, H);
        DrawText(Words, C, LeftEdge + (X - W * Factor * .5f) * Zoom,
            TopEdge + Y * Zoom, Face, Factor * Zoom, false);
    };

    DrawRect(Ink, 0.f, 0.f, static_cast<float>(Canvas->SizeX), static_cast<float>(Canvas->SizeY));
    // A banded sun above a skyline. Fixed stars never jump on resize or replay.
    for (int32 I = 0; I < 62; ++I)
        Box(22.f + (I * 293) % 1234, 93.f + (I * 107) % 158, 2.f, 2.f, White);
    for (int32 I = 0; I < 23; ++I)
    {
        const float Offset = I * 7.f - 95.f;
        const float Half = FMath::Sqrt(97.f * 97.f - Offset * Offset);
        Box(640.f - Half, 211.f + Offset, Half * 2.f, 6.5f - I * .15f,
            FLinearColor(1.f, .62f - .023f * I, .13f + .006f * I));
    }
    for (int32 I = 0; I < 64; ++I)
    {
        const float H = 8.f + ((I * 47) % 87) * FMath::Abs(I - 32.f) / 32.f;
        Box(I * 20.f, 280.f - H, 20.f, H, Haze);
        if (H > 28.f) Box(I * 20.f + 4.f, 288.f - H, 6.f, 3.f, Sand);
    }

    constexpr float Horizon = 280.f;
    constexpr float ShipY = 591.f;
    constexpr float LaneWidth = 256.f;
    const auto LaneX = [](int32 Lane, float Depth) { return 640.f + (Lane - 1) * LaneWidth * Depth; };
    Line(0.f, Horizon, 1280.f, Horizon, Grid, 3.f);
    for (int32 I = -3; I <= 3; I += 2)
    {
        const float D = (720.f - Horizon) / (ShipY - Horizon);
        Line(640.f, Horizon, 640.f + I * LaneWidth * .5f * D, 720.f, Grid, 3.f);
    }
    for (int32 I = 0; I < 9; ++I)
    {
        const float T = (I + (Flight.Tick % 24) / 24.f) / 9.f;
        const float Y = Horizon + 440.f * T * T;
        Line(0.f, Y, 1280.f, Y, Haze, 2.f);
    }
    Line(256.f, ShipY, 1024.f, ShipY, Grid, 4.f);
    Line(512.f, Horizon, 768.f, Horizon, Cyan, 2.f);

    // Each crossing shows a diamond, an X and a clear lane. Draw farther gates first.
    constexpr int32 ApproachTicks = 180;
    for (int32 I = BeaconDrift::GateCount - 1; I >= Flight.NextGate; --I)
    {
        const BeaconDrift::FGate& Gate = BeaconDrift::Gates[I];
        const int32 Left = Gate.CrossingTick - Flight.Tick;
        if (Left > ApproachTicks) continue;
        const float T = 1.f - static_cast<float>(Left) / ApproachTicks;
        const float D = .16f + .84f * T * T;
        const float Y = Horizon + D * (ShipY - Horizon);
        const float R = 12.f + 24.f * D;
        const float B = LaneX(Gate.BeaconLane, D);
        const float M = LaneX(Gate.MineLane, D);
        Line(B - R, Y, B, Y - R, Cyan, 5.f);
        Line(B, Y - R, B + R, Y, Cyan, 5.f);
        Line(B + R, Y, B, Y + R, Cyan, 5.f);
        Line(B, Y + R, B - R, Y, Cyan, 5.f);
        Box(B - 4.f, Y - 4.f, 8.f, 8.f, White);
        Line(M - R, Y - R, M + R, Y + R, Coral, 8.f);
        Line(M + R, Y - R, M - R, Y + R, Coral, 8.f);
    }

    const float X = LaneX(Flight.Lane, 1.f);
    const float Wake = 44.f + 7.f * FMath::Sin(.35f * Flight.Tick);
    constexpr float Sides[] = { -1.f, 1.f };
    for (const float Side : Sides)
    {
        Line(X, ShipY - 35.f, X + 47.f * Side, ShipY + 22.f, White, 6.f);
        Line(X + 47.f * Side, ShipY + 22.f, X, ShipY + 10.f, Sand, 5.f);
        Line(X + Side * 16.f, ShipY + 20.f, X + Side * 16.f, ShipY + Wake, Cyan, 6.f);
    }
    Box(X - 5.f, ShipY - 6.f, 10.f, 12.f, Cyan);
    const float Progress = static_cast<float>(Flight.NextGate) / BeaconDrift::GateCount;
    Box(41.f, 72.f, 1198.f, 4.f, Haze);
    if (Progress > 0.f) Box(41.f, 72.f, Progress * 1198.f, 4.f, Cyan);
    Label(FString::Printf(TEXT("BEACONS   %d / %d"), Flight.Beacons, BeaconDrift::Goal), 181.f, 22.f, 30.f, Cyan);
    Label(FString::Printf(TEXT("HULL   %d"), Flight.Hull), 1115.f, 22.f, 30.f, Sand);
    Label(TEXT("B E A C O N   /   D R I F T"), 640.f, 25.f, 24.f, White);
    if (Pilot->bUseBuiltInKeys)
        Label(TEXT("A / D or D-PAD   steer       P / MENU   pause       R   restart"), 640.f, 664.f, 26.f, White);

    using BeaconDrift::EPhase;
    using BeaconDrift::EHit;
    if (Flight.Phase == EPhase::Flying)
    {
        if (Flight.Tick - Flight.LastHitTick < 30 && Flight.LastHit != EHit::None)
        {
            const bool bMine = Flight.LastHit == EHit::Mine;
            const bool bBeacon = Flight.LastHit == EHit::Beacon;
            Label(bMine ? TEXT("HULL -1") : bBeacon ? TEXT("+1") : TEXT("MISSED"),
                X, ShipY - 90.f, 27.f, bMine ? Coral : bBeacon ? Cyan : White);
        }
        return;
    }

    const TCHAR* Title = TEXT("BEACON DRIFT");
    FString Detail = FString::Printf(TEXT("Collect %d diamonds. Dodge the X marks."), BeaconDrift::Goal);
    if (Flight.Phase == EPhase::Paused) { Title = TEXT("HOLDING"); Detail = TEXT("Your run is paused."); }
    if (Flight.Phase == EPhase::Won) { Title = TEXT("SIGNAL LOCKED"); Detail = TEXT("You cleared the route."); }
    if (Flight.Phase == EPhase::Lost)
    {
        Title = TEXT("SIGNAL LOST");
        Detail = Flight.Hull == 0 ? TEXT("Hull depleted. Watch for X marks.") : TEXT("Too few beacons. Aim for diamonds.");
    }
    Box(132.f, 302.f, 1016.f, 209.f, Ink);
    Box(132.f, 302.f, 1016.f, 4.f, Cyan);
    Label(Title, 640.f, 323.f, 55.f, White);
    Label(Detail, 640.f, 390.f, 28.f, Sand);
    if (!Pilot->bUseBuiltInKeys) return;
    Label(Flight.Phase == EPhase::Paused ? TEXT("SPACE / SOUTH BUTTON   to resume") :
          Flight.Phase == EPhase::Ready ? TEXT("SPACE / SOUTH BUTTON   to launch") :
          TEXT("SPACE / SOUTH BUTTON   to retry"), 640.f, 446.f, 28.f, Cyan);
}
