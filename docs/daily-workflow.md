# Daily Dev Workflow — KEXP Now Playing

## Every day

**1. Start the emulator**
```powershell
emulator -avd <avd-name>
```
Or launch it from Android Studio's Device Manager.

**2. Start Metro**
```powershell
npx expo start --dev-client
```

**3. Attach the debugger in VS Code**
- Open the Run and Debug panel (**Ctrl+Shift+D**)
- Select **"Debug with Expo"** and hit the green play button
- Open the app on the emulator

---

## When you need to rebuild

Run `npx expo run:android` again only when you:
- Add a new library that has native code
- Modify anything in the `android/` folder
- Update the Expo SDK version

Everything else — UI changes, logic, new screens — is just save and watch fast refresh do its thing.

---

## Useful shortcuts

| Action | How |
|---|---|
| Reload app | Press `r` in the Metro terminal |
| Open React Native DevTools | Press `j` in the Metro terminal |
| Open dev menu in emulator | `Ctrl+M` in the emulator window |
| List AVDs | `emulator -list-avds` |
| Check connected devices | `adb devices` |
