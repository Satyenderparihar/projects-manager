# How to Build an AI Influencer Agent in Claude Using Higgsfield

## Create AI Influencers That Hold and Promote Your Real Products

In this guide, you will learn how to build an AI influencer workflow inside **Claude AI** that can:

- Create a consistent AI influencer
- Connect Claude with Higgsfield AI
- Give Claude access to Higgsfield's image and video generation
- Use your real product as a visual reference
- Make the AI influencer hold your actual product
- Generate realistic UGC-style product videos
- Make the influencer talk about the product
- Keep the influencer and product visually consistent
- Generate vertical videos for Instagram Reels, TikTok and YouTube Shorts
- Turn the entire process into a repeatable AI workflow

The basic workflow looks like this:

Claude → AI Influencer → Real Product Reference → Higgsfield → Product Image → Video → Final UGC Ad

# PART 1 — Understand What You Are Building

Before creating anything, understand the system.

Claude is going to act as your **AI creative director and agent**.

Higgsfield will handle the actual **image and video generation**.

Once Higgsfield is connected to Claude through MCP, Claude can access Higgsfield's image/video generation capabilities directly from the conversation. Higgsfield says its MCP connection gives Claude access to multiple image and video models and allows the workflow to run without constantly switching between platforms.

Your workflow will look like this:

**Step 1:** Create the AI influencer.

**Step 2:** Establish the influencer's appearance.

**Step 3:** Connect Higgsfield to Claude.

**Step 4:** Upload your real product.

**Step 5:** Give Claude instructions about the product.

**Step 6:** Create an image where the influencer holds the product.

**Step 7:** Approve the image.

**Step 8:** Turn that image into a video.

**Step 9:** Give the influencer a script.

**Step 10:** Generate the final product video.

# PART 2 — What You Need Before Starting

Prepare these things first.

## 1. Claude

You need access to Claude with the ability to use connectors/custom connectors.

You will use Claude as the brain of the workflow.

## 2. Higgsfield AI

Create an account on Higgsfield AI.

You will use Higgsfield for image and video generation.

## 3. Your Real Product

This is extremely important.

If you want the influencer to hold **your actual product**, don't simply describe the product with text.

Use a clear photograph of the real product.

For example, if you are selling perfume, upload a high-quality photo of the actual perfume bottle.

Ideally, have:

- Front product photo
- Back product photo
- Side photo
- Different angles
- Close-up of the label
- Packaging photo, if applicable

The better the reference image, the better the chance of maintaining the product's appearance.

## 4. AI Influencer Reference

You also need a reference for your AI influencer.

This can be:

- A character you created with AI
- A generated influencer image
- Multiple reference images
- A consistent character identity

The goal is to create **one recognizable person** who can appear across multiple videos.

# PART 3 — Create Your AI Influencer

The first thing you want to do is create the influencer.

Open Claude and start a new conversation.

Tell Claude exactly what kind of influencer you want.

For example:

Create a realistic female AI influencer for product marketing. She should look like a real social media creator rather than an obvious AI character. Give her natural skin texture, realistic facial proportions, realistic hair, natural expressions and believable body proportions. Create a consistent identity that can be reused across future product videos.

Then describe:

- Age
- Hair
- Eye color
- Skin tone
- Face shape
- Hairstyle
- Body type
- Clothing style
- Personality
- Speaking style
- Location
- Camera style

For example:

Create a 24-year-old female lifestyle influencer with long dark brown hair, natural skin texture, realistic facial proportions, subtle makeup, warm facial expressions and a friendly personality. She should look like a real Instagram creator filming UGC content on a smartphone.

# PART 4 — Create the Influencer Reference Image

Now ask Claude/Higgsfield to create a **master reference image** of the influencer.

Use a prompt such as:

Create a highly realistic reference image of this AI influencer. Use a front-facing eye-level camera angle. Show her from approximately the waist up. Keep her face clearly visible. Use natural lighting and realistic skin texture. The image should look like a real smartphone photograph rather than an AI-generated image. Keep her identity consistent because this image will be used as the master reference for future product videos.

Generate several versions.

Don't immediately start generating videos.

First choose the influencer whose face and appearance you like the most.

# PART 5 — Lock Your AI Influencer's Identity

This step is very important.

Once you have the influencer you like, treat that image as your **master character reference**.

Don't keep changing:

- Face
- Hair
- Age
- Facial structure
- Body proportions
- Clothing style

You want the same person to appear in every video.

Think of it like creating a real influencer.

You are building a reusable character.

# PART 6 — Connect Higgsfield to Claude

Now connect Higgsfield to Claude.

Higgsfield currently provides an MCP connector specifically for connecting its generation tools to AI assistants such as Claude.

## Step 1: Open Higgsfield

Go to Higgsfield and find the MCP/connector setup.

Copy the Higgsfield MCP connector URL:

https://mcp.higgsfield.ai/mcp

Higgsfield currently lists this as its connector URL.

## Step 2: Open Claude

Open Claude.

Go to:

Settings → Connectors

Then choose:

Add Custom Connector

## Step 3: Add Higgsfield

Give the connector a name:

Higgsfield

Paste the MCP URL:

https://mcp.higgsfield.ai/mcp

Then click **Connect**.

Claude will ask you to authenticate/sign in to Higgsfield.

Complete the login process.

# PART 7 — Test the Connection

Before building the complete workflow, test whether the connection works.

Ask Claude:

Check whether Higgsfield is connected and available. If it is, generate a simple test image.

If Claude can access Higgsfield and generate the image, your connection is working.

You now have:

Claude = Brain

Higgsfield = Generation Engine

# PART 8 — Give Claude a Role

Now you can turn Claude into your AI creative agent.

Instead of asking Claude random questions every time, give it a permanent role.

Use a system instruction similar to this:

You are my AI Influencer Creative Director. Your job is to create realistic social-media product videos using my consistent AI influencer and my real product references. Before generating a video, make sure the influencer identity and product appearance are consistent. Prioritize product accuracy, realistic hand interaction, natural body movement, realistic lighting, believable facial expressions, clear product visibility and natural spoken delivery. When creating a product video, first establish the correct product-and-influencer image, get approval, and then use that approved image as the basis for video generation.

This makes Claude behave more like an **agent** instead of just a chatbot.

# PART 9 — Add Your REAL Product

This is one of the most important parts of the workflow.

Suppose your product is a perfume.

Take a clear photograph of the actual perfume bottle.

Upload it into Claude.

Then tell Claude:

This is my real product. Treat this image as the authoritative product reference. Do not redesign, replace or invent the product. Preserve the exact bottle shape, cap, colors, label, logo, proportions and important visual details.

This tells the workflow that the uploaded product is the source of truth.

# PART 10 — Tell Claude How the Product Must Be Used

Don't simply say:

Make the influencer hold my perfume.

Give Claude detailed instructions.

For example:

Use the uploaded real perfume bottle as the exact product reference. Place the bottle naturally in the influencer's hand. The bottle must remain visually consistent with the reference image. The influencer should hold the bottle naturally between her fingers, with realistic hand anatomy and believable finger placement. Keep the product facing the camera enough that viewers can clearly identify it. Do not distort the bottle, change its label, change its cap or invent additional packaging.

This is much more specific.

# PART 11 — Generate the Product + Influencer Image First

This is an important workflow.

Don't immediately ask for a video.

First create a still image where:

AI Influencer + Real Product = One Correct Frame

Higgsfield's own guidance describes workflows where a product reference and creator reference are combined before generating the final video.

Ask Claude:

Using my approved AI influencer reference and uploaded real product reference, create a realistic UGC-style image of the influencer holding the product naturally in her hand. Make the product clearly visible to the camera. Preserve the exact product appearance. Use realistic hands, fingers, skin texture, lighting and shadows. Make the image look like a real smartphone photograph taken by a social media influencer.

# PART 12 — Inspect the Image Before Generating Video

This step can save you a lot of wasted generations.

Look carefully at:

### Influencer

- Is it the same face?
- Is the hair correct?
- Does she look realistic?
- Are her proportions natural?

### Product

- Is the bottle correct?
- Is the logo correct?
- Is the label readable?
- Is the cap correct?
- Are the colors correct?
- Is the shape correct?

### Hands

- Are there five fingers?
- Are the fingers anatomically correct?
- Is the product actually being held?
- Does the grip look natural?

### Composition

- Is the product visible?
- Is the influencer looking toward the camera?
- Is the product large enough to examine?

If something is wrong, **fix the image before generating the video.**

Don't use a bad starting image and hope the video generation fixes it.

# PART 13 — Approve the Product Image

Once you have a good image, treat it as your **approved starting frame**.

This is important because the image becomes the visual foundation for the video.

The workflow is:

Reference Images → Approved Product Image → Video

Rather than:

Reference Images → Random Video

This gives you more control over consistency.

# PART 14 — Create the 10-Second Product Video

Now tell Claude exactly what the influencer should do.

For example:

Using the approved influencer-and-product image as the starting reference, create a realistic 10-second vertical 9:16 UGC video. The influencer should look directly into the camera while speaking naturally. At the beginning, she should hold the perfume bottle clearly toward the camera so viewers can see and examine it. During the middle of the video, she should briefly look at the product while naturally rotating it slightly in her hand. She should then look back into the camera and finish the sentence naturally. Maintain the exact appearance of the perfume bottle throughout the entire video. Keep realistic hands, fingers, facial expressions, body movement, lighting and product proportions. The video should feel like a real influencer filming a product recommendation on a smartphone.

# PART 15 — Add the Actual Script

Now give the influencer something natural to say.

For example:

"Okay, I've been using this perfume lately and I honestly love how fresh it smells. I love the bottle too—it looks so good. If you like something that's subtle but still gets noticed, definitely give this one a try."

The important thing is that the dialogue should fit inside the video duration.

For a short video, don't write a huge paragraph.

Keep the delivery natural.

# PART 16 — Control the Influencer's Eye Movement

If you want the influencer to feel real, don't make her stare at the camera for the entire clip.

Give her specific visual actions.

For example:

0–3 seconds

Look directly into the camera.

3–6 seconds

Bring the product closer to the camera.

Briefly look at the product.

6–8 seconds

Rotate the product slightly so viewers can see it.

8–10 seconds

Look back into the camera and finish the sentence.

This makes the video feel more like a real product demonstration.

# PART 17 — Make the Product the Hero

The biggest mistake people make with AI product videos is focusing too much on the influencer.

The viewer needs to see the product.

Tell Claude:

The product is the hero of the video. Keep the product visible and recognizable. Never allow the influencer's hand, hair, clothing or body to completely obscure the product. During the product showcase moment, move the product slightly closer to the camera while maintaining realistic perspective and proportions.

# PART 18 — Protect the Product From AI Distortion

AI video models can sometimes change products during motion.

Add explicit rules.

Use:

PRODUCT CONSISTENCY RULES:

- Do not redesign the product.
- Do not change the bottle shape.
- Do not change the logo.
- Do not change the label.
- Do not change the cap.
- Do not change the product color.
- Do not add extra products.
- Do not remove product details.
- Do not morph the product during movement.
- Do not duplicate the product.
- Keep the product physically consistent from beginning to end.

# PART 19 — Protect the Hands

Hands are another common problem.

Add:

HAND REALISM RULES:

- Natural human hands.
- Correct number of fingers.
- Correct finger proportions.
- Natural grip.
- Fingers should wrap around the product realistically.
- No merged fingers.
- No extra fingers.
- No distorted wrists.
- No unnatural bending.

# PART 20 — Make the Influencer Sound Natural

Don't make her sound like a corporate advertisement.

Tell Claude:

The influencer should sound like a real creator speaking casually to her audience. Use natural conversational pacing, realistic pauses and subtle emotional expression. Avoid an overly polished commercial voice. The delivery should feel spontaneous and authentic.

# PART 21 — Generate Multiple Versions

Don't expect your first generation to be perfect.

Generate several variations.

Change things such as:

- Hook
- Camera angle
- Background
- Script
- Product movement
- Hand position
- Influencer expression
- Call to action

For example:

### Version A — Product Review

The influencer explains why she likes the product.

### Version B — Problem/Solution

The influencer starts with a problem and introduces the product as the solution.

### Version C — Recommendation

The influencer talks casually about discovering the product.

### Version D — Product Demonstration

The influencer focuses heavily on showing how the product looks and works.

# PART 22 — Use Higgsfield's UGC Workflow

Higgsfield currently has a **UGC Factory** workflow specifically designed for creator-led product videos. It accepts a product idea plus product/creator references and can produce formats such as Product Review UGC, Unboxing UGC, Tutorial UGC and others.

You can tell Claude:

Use the Product Review UGC workflow for this product.

Then provide:

1. Your AI influencer reference
2. Your real product reference
3. The product benefits
4. The target audience
5. The desired tone
6. The script or desired talking points
7. The video duration
8. The aspect ratio

# PART 23 — Your Master Agent Prompt

Once everything is working, you can give Claude one master instruction.

Copy this:

You are my AI Influencer Product Video Agent.

Your job is to create realistic UGC product videos using my approved AI influencer and my real product references.

WORKFLOW:

1. Understand the product and target audience.
2. Analyze the uploaded real product reference.
3. Preserve the exact product design, shape, colors, label, logo and packaging.
4. Use my approved AI influencer identity consistently.
5. Create the influencer + product still image first.
6. Check that the influencer and product are visually correct.
7. Do not proceed to video generation until the starting frame is suitable.
8. Use the approved image as the visual foundation for the video.
9. Create a realistic vertical 9:16 UGC video.
10. Make the influencer speak naturally to the camera.
11. Make her clearly show the product.
12. Make her naturally look between the camera and the product.
13. Keep the product visible throughout the important product demonstration moments.
14. Maintain realistic hands and fingers.
15. Maintain consistent product geometry throughout the video.
16. Maintain consistent influencer identity throughout the video.
17. Use realistic lighting, shadows and camera movement.
18. Avoid obvious AI artifacts.
19. Keep the dialogue conversational.
20. Make the finished video feel like authentic social-media UGC rather than a traditional commercial.

PRODUCT RULES:

The uploaded product image is the authoritative reference. Never redesign, replace, morph, duplicate or invent the product.

INFLUENCER RULES:

Always maintain the approved influencer's face, hair, body proportions, age and overall appearance.

VIDEO RULES:

Default to a vertical 9:16 social-media video. Keep the video concise. Make the product clearly visible. Use natural eye contact, product interaction and realistic movement.

Before generating the final video, check product accuracy, influencer consistency, hand realism and composition.

# PART 24 — The Complete Workflow in One Line

Once everything is set up, your entire process becomes:

Upload Product → Select AI Influencer → Claude Writes Concept → Claude Creates Product Image → Approve Image → Generate Video → Review → Regenerate → Final Video

# PART 25 — How to Turn This Into a Repeatable Business System

The real power is not creating one video.

The real power is creating a reusable system.

For every new product, you can repeat:

New Product

↓

Upload Product Image

↓

Claude Understands Product

↓

Generate Influencer + Product Image

↓

Approve

↓

Generate UGC Video

↓

Create Multiple Hooks

↓

Create Multiple Variations

↓

Test the Videos

You can use the same AI influencer across many products while changing:

- Product
- Script
- Hook
- Background
- Outfit
- Camera angle
- CTA
- Target audience

# PART 26 — Example: Perfume Product

Imagine your real product is a perfume bottle.

You upload:

1. AI Influencer Reference

Your consistent female creator.

2. Real Perfume Photo

A clear image of the actual bottle.

Then tell Claude:

Create a realistic 10-second vertical UGC perfume video. The influencer should hold the exact perfume bottle from the uploaded reference. At the beginning she should look directly into the camera and introduce the perfume. She should then raise the bottle closer to the camera so viewers can clearly examine the bottle and label. She should briefly look at the bottle while naturally rotating it slightly, then look back at the camera and finish her recommendation. Keep the exact perfume bottle design, label, cap, color and proportions unchanged throughout the entire video. Use realistic hands and fingers. Make the dialogue natural and conversational, with realistic lip synchronization and subtle facial expressions. The final result should look like a real lifestyle influencer recording a product recommendation on a smartphone.

Then provide the script.

# PART 27 — What You Should NOT Do

Avoid these mistakes.

### Don't generate the video before fixing the image.

If the product is wrong in the image, it can become even worse in the video.

### Don't rely only on a text description of your product.

Use the real product photo as a reference.

### Don't constantly change your influencer.

Choose one identity and maintain it.

### Don't make the product tiny.

The audience needs to see it.

### Don't hide the product with the hand.

Make the grip natural while keeping the product visible.

### Don't write extremely long scripts.

Short-form videos need concise dialogue.

### Don't make every video identical.

Create different hooks, environments and concepts.

### Don't expect every generation to be perfect.

AI video generation is iterative.

Generate → Review → Improve → Generate again.

# PART 28 — Your Final AI Influencer System

At the end, you have created something much more powerful than a single AI video.

You have an **AI Influencer Production System**:

### CLAUDE

Your creative director and agent.

↓

### HIGGSFIELD MCP

Your connection between Claude and the generation tools.

↓

### AI INFLUENCER

Your consistent virtual creator.

↓

### REAL PRODUCT REFERENCE

Your actual physical product.

↓

### PRODUCT + INFLUENCER IMAGE

Your approved starting frame.

↓

### VIDEO GENERATION

Your realistic UGC video.

↓

### MULTIPLE VARIATIONS

Different hooks, scripts and concepts.

↓

### FINAL ADS

Videos ready for platforms such as Instagram, TikTok and YouTube Shorts.

# FINAL CHECKLIST

Before creating your first video, make sure you have:

- Claude account
- Higgsfield account
- Higgsfield MCP connected to Claude
- AI influencer created
- Master influencer reference image
- Real product photograph
- Product reference uploaded
- Product + influencer image generated
- Product image checked for accuracy
- Influencer identity checked
- Hands checked
- Product label checked
- Starting frame approved
- Video script prepared
- Product interaction instructions prepared
- 9:16 format selected
- Video generated
- Product consistency reviewed
- Influencer consistency reviewed
- Lip-sync reviewed
- Final video approved

# The Core Principle

The most important idea to remember is:

Don't ask AI to generate everything at once.

Build the workflow in stages:

Influencer → Product Reference → Product + Influencer Image → Approval → Video → Review → Variations

That gives you much more control over the final result.

And once you have this workflow working, you can reuse the same AI influencer and production system for virtually every new product you want to promote.

F

---
*Maintained with ❤️ by Satyender Parihar & Antigravity Autonomous Agent.*  
*Category: `📁 🧠 Claude / 📁 ✨ Indian AI Influencers Library`*
