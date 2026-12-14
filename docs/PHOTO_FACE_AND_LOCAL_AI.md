# MyReal3DClone V2: photo face work

The main product goal is an editable 3D likeness from an uploaded portrait, with local AI for text prompts. Ara remains the human mesh, clothing, rigging, animation and export foundation.

## What this release implements

- **Create from photo:** JPEG, PNG or WebP under 15 MB. The pinned MediaPipe Face Landmarker runs on the visitor's device. Its runtime and weights are served by this deployment; the image is not sent to an AI API or uploaded to Vercel.
- **First face fit:** compensate image-plane head roll, measure normalized facial proportions, and conservatively map these to existing editable MakeHuman head, eye, nose, lip and jaw modifiers. A strength slider limits the change. Hair, clothing and body parameters are preserved. The reference stays visible beside the model, in this tab only. Undo uses the existing history.
- **Reference starting face:** a female starting preset using the supplied portrait's visible proportions, dark bob, brown eyes, eyebrows and hoop earrings. Only preset parameters are distributed. The original photograph is not committed or served publicly. New projects and the unchanged original default start here; other saved characters are preserved. Use reference face resets explicitly.
- **Export 3D model · GLB:** a direct model download, including rig, materials and Idle/Walk/Run clips. **Save project · JSON** remains the separate editable-settings file. The default configurable model format is now GLB; FBX/OBJ remain available.
- **Local AI:** direct streaming OpenAI-compatible requests to a loopback server, with Ollama and LM Studio presets, model discovery, optional server token, cancellation, validated JSON and repair rounds. Common cloud-tagged models and non-loopback endpoints are rejected. There is no automatic cloud-provider fallback. Local prompts use a compact character guide and preserve the current character when receiving partial edits.

## Accuracy limits

This is a first proportion-fitting implementation, **not an exact identity reconstruction system**. MediaPipe supplies facial landmarks, not a fully textured human head. This implementation does not solve unseen depth, profile anatomy, scalp/hair geometry, face-specific texture projection, camera intrinsics or expression/identity disentanglement. Pose, perspective, makeup and occlusion affect the measurements. The renderer baseline calibrates the mapping, but no quantitative identity-similarity claim is made. Do not label its output a perfect clone.

The next accuracy milestone is a calibrated geometric optimizer with explicit camera/pose fitting and correspondence to the Ara topology, followed by user-specific face texture work and front/profile validation. Preserve the existing rig, facial morphs, eyelid attachment, clothing and GLB pipeline. Do not replace the human system with a static portrait mesh.

## Local AI setup

The deployed website cannot inspect or install software on a visitor's Windows PC. In Local AI settings, Detect Ollama / LM Studio checks those loopback services from the visitor's browser. Model discovery proves connectivity, not model capability. A real downloaded chat/instruct model must be running on that PC for actual prompt inference; tests using a fixture are only adapter tests.

Ollama typically exposes `http://localhost:11434/v1`; LM Studio typically exposes `http://localhost:1234/v1`. The visitor must allow the site's origin in the server's CORS settings (for Ollama, `OLLAMA_ORIGINS=https://myreal3dclone-v2.vercel.app`, then restart Ollama) and grant browser local-network permission if prompted. Keep the service bound to localhost. The endpoint must support `/models` and streaming `/chat/completions`. No particular model is selected or downloaded automatically.

## Reproducible model assets and licenses

`npm run setup:face` restores the weights pinned by `deployment/face-vision.json` and the runtime from the exact npm dependency. It runs before `npm run dev` and `npm run build`. `public/face-vision/` is generated and gitignored. The SHA-256 is checked before use. The Apache 2.0 license and model source notices are distributed with it. See `third-party/photo-face/Apache-2.0.txt`. Ara's MIT code and the MakeHuman/CMU asset notices remain intact.

Primary references:

- https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker?tab=Web
- https://storage.googleapis.com/mediapipe-assets/Model%20Card%20MediaPipe%20Face%20Mesh%20V2.pdf
- https://docs.ollama.com/api/openai-compatibility
- https://docs.ollama.com/faq
