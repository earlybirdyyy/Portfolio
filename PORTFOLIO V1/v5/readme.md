# Premium AI Automation Portfolio Template (v5)

A highly polished, responsive, single-page portfolio template customized for **Earl Rian Alcera** with advanced visual effects, local credentials storage, and updated tech stack image logos.

## Project Structure

```text
v5/
├── index.html                       # Main layout, updated text copy, certifications, and tech stack
├── style.css                        # Colors, square avatar frame, and grayscale logo filter styles
├── app.js                           # Navigation, filtering, and modal display triggers
├── profile.png                      # User-provided portrait image displayed in the hero section
├── bclogo.png                       # Botcake logo asset (now using grayscale-to-color transition)
├── gohighlevel-logo.png             # GoHighLevel custom transparent logo (with grayscale transition)
├── zapier-jumpstart.png             # Local Zapier Jumpstart certificate image
├── zapier-intermediate-zaps.png     # Local Zapier Building Intermediate Zaps certificate image
├── zapier-ai-agents.png             # Local Zapier Building AI Agents certificate image
├── make-ai-automation-explorer.jpg  # Local Make AI Automation Explorer certificate image
├── make-ai-agent-builder.jpg        # Local Make AI Agent Builder certificate image
└── README.md                        # Instructions and editing guide for v5
```

---

## What Changed in v5:
1. **GoHighLevel Custom Logo**: Replaced the text-based fallback label (`GHL`) in the tech stack grid with the custom logo image provided by the user. The background of the logo was made transparent using a .NET-based image processing script.
2. **Grayscale-to-Color Hover Effect**: Added `.tech-logo-img` CSS rules. Both **GoHighLevel** and **Botcake** logos are now styled in grayscale and slightly translucent (`opacity: 0.6`) by default. Hovering over their cards smoothly transitions them back to full color and opacity (`filter: grayscale(0%) opacity(100%)`).
3. **Botcake Purple Glow**: Modified the inline brand color variable on the Botcake card to a modern purple accent color (`#5E5BFF`), matching the purple design of the Botcake logo and producing a beautiful purple glow effect on hover.

---

## How to Run & Preview

### Option 1: Direct File Open
You can preview the template immediately by double-clicking **`index.html`** or dragging it into any web browser.

### Option 2: Local Web Server (Recommended)
Running through a local web server ensures absolute URL paths and API loaders (like Calendly) load perfectly.
* **If you have Python installed**, run this in your terminal:
  ```bash
  python -m http.server 8000 --directory "C:\Users\earl\Documents\PORTFOLIO V1\v5"
  ```

Open your browser and navigate to `http://localhost:8000`.
