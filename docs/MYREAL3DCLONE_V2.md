# MyReal3DClone V2 — Ara-based development

This fork of [Ara 3D Gen](https://github.com/olatunde85/3d-gen) is the new foundation for MyReal3DClone V2. The existing MyReal3DClone project remains a separate fallback until this version has been tested.

## Primary goal

Create an editable 3D likeness from an uploaded portrait, with local AI for prompts. The supplied reference portrait guides the starting face. See [Photo face and local AI](PHOTO_FACE_AND_LOCAL_AI.md) for the implemented first fit, its accuracy limits, and local connection requirements.

## Development principles

- Preserve Ara's existing working human meshes, morph targets, skeletons, animation clips, clothing and exports.
- Start from the **character builder**. Do not remove shared code needed by Ara Studio, Play, Educate or the CLI before dependency testing.
- Improve visual fidelity, especially eyelids, eyelashes, eyebrows, face and neck geometry, and skin.
- Keep adult female and male characters, detailed face and body morphs, clothing and animation preview.
- Preserve GLB export first; FBX and OBJ remain supported if the upstream builder supports them.
- Respect Ara's MIT code license and keep its notices. Audit third-party assets independently before redistributing.
- Avoid modifying or overwriting the original MyReal3DClone repository until V2 is verified.

## First acceptance gates

1. **Baseline**: install dependencies, run upstream typecheck, self-tests and production build. Document any missing downloadable asset requirements.
2. **Preview deployment**: deploy this fork to a separate URL. Verify the builder loads a female and male character and that morph controls visibly change anatomy.
3. **Movement**: verify idle, walk, run, transitions and playback/export of animation.
4. **Faces**: verify eyelids and eyelashes remain attached across slider extremes and facial expressions.
5. **Export**: round-trip a GLB in a separate viewer with geometry, materials, rig and animation intact.
6. **Branding**: change app name and presentation without stripping Ara attribution or breaking its linked applications.
7. **Migration**: only after acceptance, switch the MyReal3DClone public URL to the Ara-based app.

## Deployment

V2 uses the separate Vercel project `myreal3dclone-v2` (`prj_4DamRbtnJnfoZgEWh3ybqiRMKPbI`), connected to this fork. The builder is at `/app/`. The original MyReal3DClone project is unchanged.

Run `npm ci`, then `ARA_SKIP_MEDIA=1 npm run build:vercel` with Node 24 to reproduce the deployment. `vercel.json` selects that build automatically. It restores the **real character data**, then runs the upstream production build, including Studio map generation, typechecking, Vite, documentation and schemas.

### Character asset delivery

- `packages/cli/src/data-version.json` already pins Ara's official generated character archive by release URL, byte length and SHA-256. `scripts/prepare-deployment-assets.mjs` verifies it, caches the archive under `node_modules/.cache/`, and restores `public/assets` before the build. No MakeHuman source checkout or full source-pack conversion is needed in Vercel.
- The pinned archive is approximately 74 MB compressed and 77 MB unpacked. In contrast, the source workflow downloads approximately 598 MB in system/community ZIPs alone, plus the MakeHuman Git checkout and optional mocap sources. This avoids repeated large source downloads and conversions within Vercel's 45-minute build limit.
- Ara's CLI archive intentionally omits website thumbnails and the library's optimized web copy. The CC0 thumbnail snapshot is committed in `deployment/character-thumbnails.zip`, with provenance, an archive checksum and per-file checksums in `deployment/character-thumbnails.json`. The build regenerates the optimized web copy from the verified character data.
- Before replacing `public/assets`, the preparation step checks every catalog mesh, texture and thumbnail, plus the base body, morph targets and license. A missing or corrupt asset fails the build. The finished assets are served from V2's own deployment; visitors do not depend on Ara's website or an asset CDN.
- To update the character data, review the upstream archive pin and refresh the matching thumbnail snapshot together. Preserve `scripts/ASSETS_LICENSE.txt` and the archive's `LICENSE.txt`. The character data and MakeHuman thumbnails are CC0; motion-capture clips retain the upstream CMU notice and are shipped as part of the application, not as a separate data product.
- `ARA_SKIP_MEDIA=1` skips promotional videos and the optional Studio speech-model download. The upstream pages use their posters. Human geometry, skins, morphs, clothing, rigging, baked animation clips and exports remain included. To enable the optional media later, remove that environment override and verify the corresponding downloads and rights.

The upstream `npm run setup-assets` remains available for development when rebuilding character data from MakeHuman sources. A successful deployment still requires browser acceptance testing; build completion alone is not functional verification.

## Upstream

- Repository: https://github.com/olatunde85/3d-gen
- Code license: MIT (see `LICENSE`)
- Character data license: see `scripts/ASSETS_LICENSE.txt`
- Installation and asset setup: see upstream `README.md` and `package.json`.
