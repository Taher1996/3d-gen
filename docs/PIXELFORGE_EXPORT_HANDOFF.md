# PixelForge generic character export handoff

The PixelForge asset engine is maintained separately in Taher1996/PixelForge. This optional helper prepares a quarantine receipt from a **generic** local GLB; it does not change builder defaults, photo fitting, the existing CLI or export formats. Never use a user's photograph, recognizable likeness, personal preset, or other private data in this shared asset pipeline.

1. In a prepared local checkout, generate a generic preset with the existing CLI:

       npm run export -- --preset "Athletic man" --formats glb --out out

2. Identify the exact source commit with `git rev-parse HEAD`. Ensure the checkout and asset versions correspond to that declaration. Then use the actual GLB filename and exact SHA:

       node scripts/pixelforge-export-receipt.mjs out/EXPORTED.glb out/receipt.json EXACT_COMMIT_SHA --confirm-generic

3. Keep the GLB and receipt local until individual mesh, skin, garment, texture, rig and animation source rights have been audited. MakeHuman core exports are CC0; this is not blanket clearance of all Ara exports. CMU animation terms and any other non-core assets must be independently reviewed for standalone resale and redistribution. Preserve all required notices. Training requires separate positive evidence.

4. Only after the exact bytes and complete component rights pass review, add an approved artifact record in the PixelForge repo. Run its offline import gate and independent Godot loading/animation tests. Do not copy personal reference imagery or identity-derived models into either repository or training corpus.

The receipt contains a hash and user-declared source revision, no local paths, raw input image, character name or parameters. It is not proof of identity, source revision, legal clearance, full glTF validity, or working export. It always says quarantine and will not overwrite a receipt.

Test: `node --test scripts/pixelforge-export-receipt.test.mjs`.
