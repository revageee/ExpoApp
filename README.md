# ExpoApp — «повторялка» (Talking Tom)

Expo + `rive-react-native` + `expo-av`. Персонаж з [Rive Community](https://rive.app/community/files/5628-11215-wave-hear-and-talk/) (файл `assets/wave-hear-talk.riv` у бандлі — без сторонніх API).

## Як запускати

`rive-react-native` має нативний код → **не працює в Expo Go**. Потрібен dev build:

```bash
npm install
npx expo prebuild
npx expo run:ios
# або
npx expo run:android
```

Далі `npx expo start --dev-client`.

## Що прийняв і чому

1. **Метринг і запис.** У `expo-av` рівень сигналу (`metering`) доступний лише під час активного запису, тому запис триває весь цикл очікування; сегмент «мовлення» відсікається за таймером тиші (~1 с після останнього перевищення порогу) та мінімальною тривалістю, щоб відсікати випадкові шуми.
2. **Вищий голос.** Окремого pitch-shift без зміни темпу в чистому Expo немає; використано `Sound.setRateAsync(rate, false)` — класичний «чіпмунк» (вищий тон і трохи швидше), без серверів і нативних DSP-бібліотек.
3. **Rive.** Стани керуються булевими інпутами `Hear` / `Talk` у `State Machine 1`; після зміни інпутів викликається `play(..., isStateMachine: true)` — це узгоджено з рекомендаціями Rive для коректного оновлення на iOS.
4. **.riv у репозиторії.** Щоб виконати вимогу «без зовнішніх сервісів», анімація не тягнеться з CDN під час роботи додатку — файл лежить в `assets/` і підвантажується через `expo-asset`.

## Ліцензія Rive-асету

Перевір умови ліцензії оригінального файлу на сторінці Rive Community перед публікацією в сторах.

## GitHub

Локально вже налаштовано `origin` на `git@github.com:revageee/ExpoApp.git`. Якщо `git push` падає через SSH, додай ключ на GitHub або тимчасово:

`git remote set-url origin https://github.com/revageee/ExpoApp.git` і виконай `git push -u origin main`.
