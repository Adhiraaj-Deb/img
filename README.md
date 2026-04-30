# Image Clipboard

Image Clipboard is a polished React + Vite app that previews a selected image and copies the actual image content to the clipboard on supported web browsers and Android devices packaged with Capacitor.

## Features

- Drag-and-drop and file picker image loading
- Image preview with filename, MIME type, size, and dimensions
- Honest clipboard capability messaging for web and Android
- Async Clipboard API image writes on supported browsers
- Native Android clipboard image bridge using Capacitor and a FileProvider-backed content URI
- Responsive layout with light and dark themes

## Scripts

- `npm run dev` - start the web app in development
- `npm run build` - type-check and build the web bundle
- `npm run preview` - preview the production web build
- `npm run cap:sync` - sync the built web app into Android
- `npm run android:open` - open the Android project in Android Studio
- `npm run android:run` - run the Android app on a connected device or emulator

## Setup

1. Install dependencies with `npm install`
2. Start the web app with `npm run dev`
3. Build the web app with `npm run build`
4. Generate or sync the Android platform with `npm run cap:sync`
5. Open Android Studio with `npm run android:open`

## Android clipboard approach

The official Capacitor Clipboard plugin is included for baseline clipboard integration, but actual image clipboard writes on Android are handled by a custom Capacitor plugin because the official plugin does not write binary image clipboard items. The native plugin:

1. Accepts base64 image data from the web layer
2. Writes the decoded file into the app cache
3. Exposes that file through `FileProvider`
4. Places a `content://` image item on the clipboard with the correct MIME type

This gives real clipboard image content instead of a plain-text placeholder.
