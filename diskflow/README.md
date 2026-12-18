# DiskFlow – Free Space Management Simulator
Group 15 · Acropolis Institute of Technology and Research, Indore

## Run in VS Code
1. Install Node.js 18+. Open this folder in VS Code (File > Open Folder).
2. Terminal > New Terminal, then:
   npm install
   npm run dev
3. Open the printed http://localhost:5173 address.

No backend, database or API keys. Everything runs in the browser; data is saved in LocalStorage.

## Structure
src/lib: bitmap.js, linkedList.js, grouping.js (algorithms), disk.js (shared model), steps.js
src/store: DiskContext.jsx (state, validation, persistence) · src/components · src/pages
