# Rusty Red: Acorn Rescue

A game by NAYAB GAMES.

## Get the APK (no command line)
1. Unzip the download on a computer.
2. Open your repo on github.com > **Add file > Upload files**. Drag in everything inside the folder (including `src`), then **Commit changes** to `main`.
3. Hidden folders are often skipped. If `.github` is missing: **Add file > Create new file**, name it `.github/workflows/build-apk.yml`, paste the file's contents, commit.
4. Open the **Actions** tab and wait for the green tick on the newest run.
5. On your phone, open the repo's **Releases** page and tap `rusty-red.apk`.
6. When Android asks, allow **Install unknown apps** for your browser.

Builds are signed with your own key, kept in the repo secrets `KEYSTORE_BASE64` and `KEYSTORE_PASSWORD` (key alias `rusty`). Back up the `.jks` file and password: without them, updates cannot install over the old app.

## Controls
Arrows/A-D move, Space/W jump (twice for double jump), Shift dash, P pause.

## If the build fails
- **npm ci error:** `package-lock.json` is missing or older than `package.json`. Upload both from the same zip.
- **No Actions run:** check the workflow path, and that your branch is `main`.
- **Release step says 403:** Settings > Actions > General > Workflow permissions > Read and write.
- **Gradle error:** open the red step and copy the first lines containing `error` to me.
