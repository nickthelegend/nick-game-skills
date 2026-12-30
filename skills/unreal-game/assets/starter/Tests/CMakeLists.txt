cmake_minimum_required(VERSION 3.16)
project(BeaconDriftChecks LANGUAGES CXX)

add_executable(BeaconDriftTests BeaconDriftTests.cpp)
target_compile_features(BeaconDriftTests PRIVATE cxx_std_17)
if(MSVC)
    target_compile_options(BeaconDriftTests PRIVATE /W4 /WX)
else()
    target_compile_options(BeaconDriftTests PRIVATE -Wall -Wextra -Werror)
endif()

enable_testing()
add_test(NAME BeaconDriftRules COMMAND BeaconDriftTests)
