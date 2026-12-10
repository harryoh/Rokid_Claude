# harryoh/Rokid_Claude — fork notes

Fork of [williamlzz/Rokid_Claude](https://github.com/williamlzz/Rokid_Claude), kept
in sync with upstream by **merging** `upstream/main` into this `main`. Our changes stay
on top as ordinary commits; nothing here is rebased or force-pushed.

## What this fork changes

| Area | Change | Why |
|---|---|---|
| Language | Korean (`ko`) added and made the default in the app and the relay: HUD strings, voice commands (새 대화 · 종료 · 와이파이 · 언어 바꿔), whisper `-l ko`, permission labels, a Korean dictionary (`relay/dictionary.ko.json`), model-switch intent ("모델 바꿔줘") | The owner speaks Korean; upstream only had zh/en, so Korean speech was transcribed as English and garbled |
| Language | Relay appends a system prompt for `ko` asking Claude to reply in Korean, briefly (`Tr.replyHint` → `--append-system-prompt`) | Replies are read on a small HUD |
| Language | Relay default is `ko` (unknown/missing client language), and `ROKID_FORCE_LANG=ko` fixes every connection to Korean whatever the glasses' config says | A config QR made with `lang=en` left the glasses sending English-mode audio, so Korean speech came back translated into English |
| Language | App is Korean-only: `FORCED_LANG = "ko"` in `Config.kt` (`appLang`) overrides config.json and the voice switch | A config QR with `lang=en` kept the HUD in English and the voice switch could not be heard once the relay transcribes Korean only |
| Language | Voice "switch language" toggles ko ↔ en and is written back to `config.json` | Upstream switch lasted only for the session |
| Scanner | Keep screen on while scanning, analyse frames at 1280×720, ZXing `TRY_HARDER` | The glasses could not read a config QR shown on a monitor, and blanked mid-scan |
| Permissions | `ROKID_SKIP_PERMISSIONS=1` runs `claude -p --permission-mode bypassPermissions` without the PreToolUse hook (`runnerOptions` in `claude-runner.ts`); unset keeps upstream's ask-on-glasses flow | The owner runs the relay inside a container whose only writable host folder is the workspace mount, and did not want a prompt per tool call |
| Display | Keep the screen on for 60 s after the last activity (`KeepOn.kt`) | Upstream released the screen as soon as a run ended, before the reply could be read |

Tests for each change are in `relay/tests/ko.test.ts`, `relay/tests/skip-permissions.test.ts`, `relay/tests/force-lang.test.ts` and
`android/app/src/test/java/com/rokid/relayhud/{KoreanTest,KeepOnTest,ForcedLangTest}.kt`.

## Syncing with upstream

```bash
git remote add upstream https://github.com/williamlzz/Rokid_Claude   # once
git fetch upstream
git merge upstream/main          # resolve conflicts keeping the changes above
(cd relay && npm ci && npx vitest run)
(cd android && ./gradlew :app:testDebugUnitTest :app:assembleDebug)   # JDK 17
git push origin main
```

Conflicts are most likely in `Strings.kt`, `Commands.kt`, `Config.kt`, `MainActivity.kt`
(app) and `i18n.ts`, `server.ts` (relay) — the files the language change touches. A new
upstream string field needs a Korean value in `Strings.kt` (`KoreanTest` fails on an empty
one).

## Deployment

The relay runs from a checkout of this fork; its Docker build copies `relay/` from that
checkout. After a merge: pull there, rebuild the image, restart the container.

The APK is a debug build. Keep building it on the same machine: the debug keystore signs
it, and a build signed with a different key cannot be installed over the existing app
(the app would have to be removed, losing its saved server config).
