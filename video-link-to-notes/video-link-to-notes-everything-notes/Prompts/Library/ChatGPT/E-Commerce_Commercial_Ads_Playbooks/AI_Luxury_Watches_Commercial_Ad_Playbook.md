# ⌚ AI Luxury Watches Ad Playbook (ChatGPT + Google Flow Veo)

> 🎬 **Objective**: Produce broadcast-quality 9:16 luxury wristwatch video commercials using ChatGPT image synthesis and Google Flow Veo animation with 100% dial/logo consistency.

---

## 📸 Step 1: ChatGPT 8K Studio Anchor Image Prompt

**Instructions**: In ChatGPT mobile or web app, tap `+` (Photos), upload any real watch catalog or phone photo, and paste this master prompt:

```text
Create an ultra-realistic, premium luxury watch product photography image using the newly uploaded watch photograph as the ONLY product reference.

DYNAMIC PRODUCT REFERENCE:
Automatically identify and reproduce the exact watch shown in the latest uploaded reference image. Every time a new watch image is uploaded, completely adapt the product to match that specific watch. Preserve its exact brand name, logo, dial design, case shape, materials, colors, numbers, hands, crown, strap design, texture, stitching, proportions, and all visible details. Do not reuse any watch design from previous generations. Never invent or substitute product features.

FIXED HAND AND POSE:
Show a realistic human hand wearing elegant, clean white cotton gloves, gently holding the watch upright between the fingers, exactly like a professional luxury watch showroom presentation. The watch face must point directly toward the camera. The hand should naturally support the lower strap while the fingers hold the watch delicately. Maintain the same hand position, natural finger anatomy, glove texture, camera angle, and product presentation style across every generation.

FIXED BACKGROUND:
Beautiful soft ivory and warm cream fabric arranged in elegant flowing folds, creating a sophisticated luxury product photography environment.

LIGHTING AND CAMERA:
Soft golden sunlight entering from the upper left, natural shadows, realistic metallic reflections, professional macro product photography, shallow depth of field, premium editorial commercial aesthetic, 85mm lens, photorealistic 8K details.

IMPORTANT CONSISTENCY RULES:
Only the watch changes according to the newly uploaded reference image. Keep the white-gloved hand, holding pose, cream fabric background, lighting direction, camera perspective, and overall visual composition consistent. Automatically accommodate different watch sizes, shapes, and straps while maintaining realistic proportions and natural handling. No extra hands, no distorted fingers, no invented logos, no text overlays, no watermarks, no additional products.

OUTPUT: Vertical 9:16, ultra-realistic luxury watch product photography, suitable for premium product advertisements and image-to-video animation.
```

---

## 🎥 Step 2: Google Flow 10-Second Video Commercial Prompt

**Settings in Google Flow**:
* **Mode**: `Video`
* **Model**: `Veo 3.1` or `Omni 1.1 Flash`
* **Resolution**: `720p`
* **Duration**: `10s` (or `6s`)
* **Aspect Ratio**: `9:16` (Vertical)
* **Start Frame**: Upload the ChatGPT-generated 9:16 image.

**Google Flow Prompt**:
```text
Replace only the wristwatch in the video using the provided reference image. Match the exact design, color, details, logo, and strap as accurately as possible. Keep the entire original video unchanged. Do not invent a new design or replace it with a similar product. Prioritize product accuracy and consistency across every frame.
```

*Alternative Cinematic Camera Motion Prompt*:
```text
Cinematic luxury watch commercial. The white-gloved hand gently tilts and rotates the luxury chronograph watch to showcase the gleaming rose gold bezel, reflections on the crystal glass dial, Roman numerals, and the dual-tone ceramic links. Smooth slow-motion camera zoom into the watch face, soft natural sunlight highlights, premium jewelry showroom aesthetic, photorealistic 8K details.
```

---

## 🖼️ Reference Previews Generated on Google Flow
* `📁 🎨 Generated_Assets/luxury_watch_rose_gold_ceramic.jpg`
* `📁 🎨 Generated_Assets/luxury_watch_platinum_sapphire.jpg`
