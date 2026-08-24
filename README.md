# AutoApprove

Landing page for AutoApprove, a construction automatic-approval system. Drop a PDF, the form fills itself.

This is a client-only React page. There is no backend and no login.

The page opens on a one-shot comparison: a person reads the sample start packet, types with two visible corrections, and a clock runs to 3:42. Auto-fill finishes in 0:08. It plays once. Replay is a click.

The results under that hook show the filled fields from the packet, the payment and schedule values, the contract check flags, and the time saved on this form (3:34, 28x faster). Those numbers match the clocks.

A drop zone lower on the page accepts a real PDF and fills the preview form with the same demo packet.

## Run

```bash
npm install
npm run dev
```

Open the local URL Vite prints, usually `http://localhost:5173`.

## Stack

Vite, React, TypeScript, and Motion (Framer Motion).
