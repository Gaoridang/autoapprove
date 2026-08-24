# AutoApprove

Landing page for AutoApprove, a construction automatic-approval system. Drop a PDF, the form fills itself.

This is a client-only React page. There is no backend and no login. The side-by-side comparison uses scripted demo data. On the manual side, a person reads the sample start packet, types with two visible corrections, and a clock runs to 3:42. Auto-fill finishes in 0:08. The card under that section uses those same times. The hero drop zone accepts a real PDF and fills the preview form with that same demo packet.

## Run

```bash
npm install
npm run dev
```

Open the local URL Vite prints, usually `http://localhost:5173`.

## Stack

Vite, React, TypeScript, and Motion (Framer Motion).
