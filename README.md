# KUNIM

KUNIM is an Expo / React Native daily planner with a Pomodoro timer.

## Build an Android APK with GitHub Actions

1. Upload the **contents of this project folder** to the root of your GitHub repository (not the enclosing folder itself).
2. Ensure the default branch is `main`, or edit `.github/workflows/android.yml` to match your branch name.
3. Open the repository's **Actions** tab.
4. Select **KUNIM Android APK** and choose **Run workflow**. A push to `main` also starts a build.
5. When the run succeeds, open the run and download the `KUNIM-APK` artifact.
6. Extract the artifact ZIP; install `app-debug.apk` on an Android device.

This workflow creates a **debug APK** for testing. A Play Store release requires a separately configured, signed release build.
