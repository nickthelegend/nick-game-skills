#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "GameFramework/PlayerController.h"
#include "BeaconDriftRules.h"
#include "BeaconDriftGameMode.generated.h"

UCLASS()
class BEACONDRIFT_API ABeaconDriftGameMode : public AGameModeBase
{
    GENERATED_BODY()

public:
    ABeaconDriftGameMode();
};

UCLASS()
class BEACONDRIFT_API ABeaconDriftController : public APlayerController
{
    GENERATED_BODY()

public:
    // Disable in a controller Blueprint before binding the actions to Enhanced Input.
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Beacon Drift")
    bool bUseBuiltInKeys = true;

    UFUNCTION(BlueprintCallable, Category="Beacon Drift")
    void StartOrResumeRun();

    UFUNCTION(BlueprintCallable, Category="Beacon Drift")
    void ChangeDriftLane(int32 Direction);

    UFUNCTION(BlueprintCallable, Category="Beacon Drift")
    void ToggleRunPause();

    UFUNCTION(BlueprintCallable, Category="Beacon Drift")
    void RestartRun();

    UFUNCTION(BlueprintPure, Category="Beacon Drift")
    int32 GetBeaconCount() const { return Run.Beacons; }

    // Cosmetic hooks for a controller Blueprint. One event per crossing.
    UFUNCTION(BlueprintImplementableEvent, Category="Beacon Drift")
    void OnGatePassed(bool bCollected, bool bDamaged, int32 RemainingHull);

    const BeaconDrift::FRun& GetDriftRun() const { return Run; }

protected:
    virtual void PlayerTick(float DeltaTime) override;

private:
    BeaconDrift::FRun Run;
};

UCLASS()
class BEACONDRIFT_API ABeaconDriftHUD : public AHUD
{
    GENERATED_BODY()

public:
    virtual void DrawHUD() override;
};
