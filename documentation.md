# Image Clipboard

## 1. Project Overview
Image Clipboard is a production-ready, client-side web application that lets a user upload an image from their local machine and safely copy the actual image data into their system clipboard so it can be pasted into other applications (like Word, Slack, Photoshop, etc.). It uses modern web APIs (`navigator.clipboard.write` and `ClipboardItem`) while providing detailed status messaging and fallback mechanisms, focusing on real-world browser correctness and honest UX. No data leaves the device since there is no backend.

## 2. Folder Structure
```text
image_clip/
├── index.html   (Main layout and semantic structure)
├── styles.css   (Styling, responsive design, dark mode)
└── script.js    (Image handling, validation, canvas normalization, clipboard logic)
```

## 3. Full Contents of Every File
*(The files have been generated and saved locally in your directory: `index.html`, `styles.css`, and `script.js`)*

## 4. How the Image Clipboard Pipeline Works
1. **Selection:** The user selects an image via drag-and-drop or standard file picker.
2. **Validation:** The application checks the MIME type to ensure it is a supported image (`image/png`, `image/jpeg`, `image/webp`, `image/gif`, or `image/svg+xml`).
3. **Preview & Metadata:** The file is converted to a Blob URL (`URL.createObjectURL`) for rendering in an `<img>` tag to show a preview and calculate intrinsic dimensions. The user sees exact file details (size, type, dimensions).
4. **Copy Action:** When the user clicks "Copy to Clipboard":
   - **Support Verification:** The app confirms if `navigator.clipboard.write` and `ClipboardItem` exist.
   - **Conversion / Normalization:**
     - If the file is a `PNG`, it copies the original blob directly.
     - If the file is `SVG`, it checks if the browser explicitly supports copying `image/svg+xml`. If yes, it copies the SVG blob. If not (the common case), it draws the SVG to an invisible `<canvas>` and exports it as a `image/png` blob.
     - If the file is `JPG/WEBP/GIF`, it draws the image onto a `<canvas>` and exports it as a `image/png` blob. This normalization significantly improves paste compatibility across system applications (like native desktop tools that might reject raw WebP clipboard items).
   - **Clipboard Write:** It instantiates `new ClipboardItem({ [mimeType]: blobToCopy })` and calls `navigator.clipboard.write()`.
5. **Feedback:** Uses a try-catch block to display honest success or failure states (e.g., if clipboard permission is denied or the API errors out).

## 5. Browser Compatibility Notes
- **API Requirement:** The app depends strictly on `navigator.clipboard.write()` and `ClipboardItem`.
- **Secure Context:** The Clipboard API requires a Secure Context (HTTPS or localhost). If opened via `file://`, modern browsers will block the clipboard write.
- **Chromium (Chrome/Edge):** Excellent support. PNG is universally supported.
- **Firefox:** Supports copying `image/png`. Support for `ClipboardItem` is available in modern versions.
- **Safari:** Requires a user gesture (which we have: the copy button click). Canvas `toBlob` might be required to ensure format strictness. Safari does not yet support `ClipboardItem.supports()`, which the app handles safely with a feature detection fallback.
- **Fallback:** If a browser natively does not support `navigator.clipboard.write` or is missing `ClipboardItem`, the "Copy to Clipboard" button is cleanly disabled and the user is shown a banner explaining that their browser lacks support. No fake fallbacks (like writing a base64 string to a text clipboard) are used.

## 6. Local Run Instructions
Because the application uses the modern Async Clipboard API, it **must** be run on a secure context (e.g., `localhost`). Opening the `index.html` directly via the `file://` protocol may cause the clipboard operations to be blocked by the browser.

Run a local server. For example, if you have Python installed, open your terminal in the directory and run:
```bash
python -m http.server 8000
```
Then, open your browser and navigate to: `http://localhost:8000`

## 7. Testing Checklist
- [ ] **Upload PNG:** Verify preview renders correctly and copying works without canvas normalization. Paste into an image editor.
- [ ] **Upload JPG/JPEG:** Verify preview renders and copying triggers the canvas normalization to PNG. Paste into an image editor.
- [ ] **Upload WEBP:** Verify the same canvas normalization works and the image is successfully pasted into another app.
- [ ] **Upload SVG:** Verify it falls back to PNG normalization (or native SVG copy if in a supported browser).
- [ ] **Invalid File Upload:** Upload a `.txt` file and verify the error message appears, rejecting the preview.
- [ ] **Supported Browser (Localhost/HTTPS):** Verify the top banner says "Image clipboard writing is supported."
- [ ] **Unsupported/Insecure Browser (File URI):** Open via `file://` and verify the top banner correctly warns about secure contexts and disables the copy button.
- [ ] **Dark Mode:** Change your OS/Browser to dark mode and verify the UI updates to the dark slate theme.
- [ ] **Mobile Layout:** Shrink the browser window width and ensure the actions (Copy/Clear) stack vertically and the layout does not break.
- [ ] **Repeated Uploads:** Upload an image, click clear, then upload a different image. Ensure old object URLs don't leak and dimensions update correctly.
