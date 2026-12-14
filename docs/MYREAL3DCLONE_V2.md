# MyReal3DClone V2 — Ara-based development

This fork of [Ara 3D Gen](https://github.com/olatunde85/3d-gen) is the new foundation for MyReal3DClone V2. The existing MyReal3DClone project remains a separate fallback until this version has been tested.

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

The existing MyReal3DClone Vercel projects are **not** automatically connected to this new fork. A new Vercel project or a repository reassignment is required. Do not claim a public V2 deployment until a deployment is actually created and verified.

## Upstream

- Repository: https://github.com/olatunde85/3d-gen
- Code license: MIT (see `LICENSE`)
- Character data license: see `scripts/ASSETS_LICENSE.txt`
- Installation and asset setup: see upstream `README.md` and `package.json`.
