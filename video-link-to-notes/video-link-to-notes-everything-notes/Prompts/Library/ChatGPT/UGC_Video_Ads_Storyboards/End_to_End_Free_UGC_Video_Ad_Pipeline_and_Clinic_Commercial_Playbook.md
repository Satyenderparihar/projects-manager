# 📱 End-to-End Free UGC Video Ad Pipeline & Local Business Commercial Playbook

> 🎬 **Overview**: Reverse-engineered master blueprints from viral Instagram campaigns for generating 100% free high-converting UGC video ads, product commercials, and local business promotional videos using ChatGPT, Google Flow (Veo 2 / Nano Banana), and Gemini.
> 👤 **Creator References**: Doodle Media Agency (@doodlemediaagency), Tech AI Creators.

---

## ⚡ Framework 1: 100% Free UGC Video Ad Automation Pipeline (Product to Video)

### 🚀 Step-by-Step Production Sequence

```mermaid
flowchart LR
    A["📸 Upload Product Photo"] --> B["⚡ Run /UGC Video prompt"]
    B --> C["👤 Run generate character sheet"]
    C --> D["🌊 Google Flow Project"]
    D --> E["🎬 Veo 2 / Nano Banana Generation"]
    E --> F["✨ logoremover.ai (Watermark Fix)"]
```

### Step 1: ChatGPT Prompt — `/UGC Video prompt`
Upload your product image (e.g. Wireless Over-Ear Headphones, Serum Bottle, Gadget) into ChatGPT and send:

```text
Create a realistic, premium UGC-style product video prompt featuring the exact product shown in the reference image. Preserve the exact colors, shape, branding, and logo. Do not redesign or alter the product.
Setting: A relatable young Indian creator sitting in a clean modern bedroom/home-studio with natural daylight through a window. Authentic creator aesthetic rather than a polished commercial.
Include:
- Shot 1 Hook: Creator holds product close to camera, smiling, saying a natural hook.
- Shot 2 Product close-up: Smooth macro rotating angles showing details and textures.
- Shot 3 Experience: Creator using/wearing the product with genuine emotion.
- Shot 4 Lifestyle: Casual interaction in daily routine.
- Shot 5 Call-to-action: Creator placing product on desk, giving final endorsement.
```

### Step 2: ChatGPT Prompt — `generate character sheet`
Immediately after Step 1, generate a multi-angle consistency anchor sheet:

```text
Generate a full 9-panel character model sheet for a 22-year-old friendly Indian creator (name: Abhi) for a UGC brand shoot. Include front view, side profile, 3/4 turn, back view, facial expressions (excited, neutral, smiling, confident), and casual modern everyday outfit (black oversized tee, denim jeans, minimal sneakers). High-definition, clean studio lighting, consistent facial geometry.
```

### Step 3: Google Flow Dispatch
1. Open `flow.google.com` and create or open your project.
2. In the generation panel, upload **Both Assets**:
   - Reference Asset 1: **Character Sheet** (from Step 2).
   - Reference Asset 2: **Clean Product Photo** (from your catalog).
3. Paste the generated UGC storyboard video prompt.
4. Set model to **Veo 2** or **Nano Banana Pro** and click **Approve / Generate**.

### Step 4: Watermark Removal
If testing on free tiers with preview watermarks, pass the exported MP4 through `logoremover.ai` or crop cleanly with FFmpeg in Satyanarayan Studio (`python studio.py render`).

---

## 💄 Framework 2: 35-Second Luxury E-Commerce UGC Ad (MARS Lipstick)

* **Objective**: Generate a high-fashion, premium beauty commercial in 35 seconds.
* **Input**: Simple white-background lipstick product photo.

### Step 1: ChatGPT Storyboard Generation Prompt
```text
Ai story board for brand shoot
```

### Step 2: Storyboard Base Visual Style Prompt
```text
Ultra-realistic luxury cosmetics campaign, premium beauty advertising photography, dusty rose lipstick, champagne/nude metallic packaging, soft warm studio lighting, subtle reflections, elegant feminine aesthetic, creamy makeup texture, realistic skin and product texture, shallow depth of field, macro photography, sophisticated editorial composition, clean luxury background, cinematic lighting, high-end beauty commercial.
```

### Step 3: Video Animation Prompt (Gemini / Google Flow)
```text
Generate a UGC style video according to this storyboard: A charming Indian model in a chic knit sleeveless top admiring her lips in a warm-lit mirror, applying creamy dusty rose lipstick with confidence. Cut to lifestyle scene at a cozy sunlit cafe sipping espresso, laughing naturally. Close-up macro of the lipstick glide on skin texture, ending with an aesthetic flat-lay of the product surrounded by soft rose petals and silk fabric. Professional voiceover: "Meet your new everyday favorite. Smooth, creamy, and effortless. Your shade. Your statement."
```

---

## 🏥 Framework 3: Local Business & Healthcare Clinic Video Commercial (Sheik Dental Studio)

* **Objective**: Attract local footfalls and new patient appointments with a reassuring, high-trust 10-second commercial.

### Step 1: ChatGPT Customization Prompt
```text
Clinic name is Sheik Dental Studio and the Dentist is Female, location is Quepem, Goa. Please update the given information. Main agenda of the clinic is footfalls. Format: 10-scene brand video storyboard with visual descriptions, on-screen text, and audio cues.
```

### Step 2: Video Commercial Prompt (Gemini / Google Flow)
```text
Generate a 10-second broadcast-ready commercial video for a modern dental clinic:
- Scene 1: Sleek modern exterior storefront with glowing backlit 3D sign "Sheik Dental Studio, Quepem, Goa" in the evening.
- Scene 2: Welcoming receptionist warmly greeting an Indian female patient at a clean marble reception desk. On-screen text: "Walk In. Smile Out."
- Scene 3: A professional female dentist in a white lab coat gently consulting and treating the patient in a hi-tech dental chair with gentle overhead light. Text: "Painless. Precise. Personalised Care."
- Scene 4: Joyful patient looking in a handheld circular mirror, admiring her bright white smile. Text: "Your Smile, Our Passion."
- Scene 5: Elegant corporate end card with clinic logo, gold tooth icon, phone number, address, and CTA: "VISIT TODAY! Better Smiles, Better Lives."
- Audio: Uplifting, warm acoustic background track with reassuring female voiceover.
```

---
*Maintained with ❤️ by Satyanarayan Studio Automation.*
