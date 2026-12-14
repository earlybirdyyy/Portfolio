# Premium AI Automation Portfolio Template (v4)

A highly polished, responsive, single-page portfolio template customized for **Earl Rian Alcera** with advanced visual effects and local credentials storage.

## Project Structure

```text
v4/
├── index.html                       # Main layout, updated text copy and certifications grid
├── style.css                        # Colors (metallic matte red), square avatar frame, and glows
├── app.js                           # Navigation, filtering, and modal display triggers
├── profile.png                      # User-provided portrait image displayed in the hero section
├── bclogo.png                       # Botcake logo asset
├── zapier-jumpstart.png             # Local Zapier Jumpstart certificate image
├── zapier-intermediate-zaps.png     # Local Zapier Building Intermediate Zaps certificate image
├── zapier-ai-agents.png             # Local Zapier Building AI Agents certificate image
├── make-ai-automation-explorer.jpg  # Local Make AI Automation Explorer certificate image
├── make-ai-agent-builder.jpg        # Local Make AI Agent Builder certificate image
└── README.md                        # Instructions and editing guide for v4
```

---

## What Changed in v4:
1. **Credentials Section Replacement**: Replaced the entire certifications grid with exactly 5 specific certificates:
   * **Zapier Academy: Jumpstart**
   * **Zapier Academy: Building Intermediate Zaps**
   * **Zapier Academy: Building AI Agents**
   * **Make Academy: AI Automation Explorer**
   * **Make Academy: AI Agent Builder**
2. **Local Certificate Images**: Copied the 5 user-provided images into the root of the project as local assets, avoiding dependencies on external URLs.
3. **Modal Preview Alignment**: Updated data attributes in the certifications section to load local image resources inside the interactive detail modal cards.

---

## How to Run & Preview

### Option 1: Direct File Open
You can preview the template immediately by double-clicking **`index.html`** or dragging it into any web browser.

### Option 2: Local Web Server (Recommended)
Running through a local web server ensures absolute URL paths and API loaders (like Calendly) load perfectly.
* **If you have Python installed**, run this in your terminal:
  ```bash
  python -m http.server 8000 --directory "C:\Users\earl\Documents\PORTFOLIO V1\v4"
  ```

Open your browser and navigate to `http://localhost:8000`.
