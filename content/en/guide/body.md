# Bodies and injuries
People here have no health bar. Whether they live depends on where they were hit, how much blood they lost, and whether anyone helps.

![X-ray, with the third-generation body](places/xray.webp)

## What wounds do
- **Arterial bleeding**: sprays, and becomes dangerous within seconds.
- **Venous bleeding**: slower, and still fatal if ignored.
- **Broken bones**: they cannot stand, hold things or move properly.
- **Collapsed lung**: breathing gets harder and harder.
- **Brain and spinal cord**: they drop at once.
- **Burns, frostbite and acid**: damage works from the outside in.

## Looking inside
Press `X` for x-ray to see bones, organs and blood vessels. Hold `X` for a large view you can turn around.

## NPCs react
- When shot they bend toward the wound, hold it, stagger and drop to their knees.
- When pushed they step to keep their balance, and fall only if they cannot.
- When others get hurt they run or take cover. Armed ones shoot back.
- Blinded people feel their way around.
- With "NPC emotions" on, stress makes them shake, feel sick and beg.

## Animals too
Animals have their own skeletons and organs. They may run, or gather around a body to eat it.

![People and animals](places/people.webp)

## Three generations of anatomy
Every NPC has a full set of bones, organs, vessels and nerves inside, and a bullet damages whatever it passes through. That set has gone through three generations since 0.1.0.

| Generation | Version | In short |
|---|---|---|
| First | 0.1.0 | Roughly the right places, very simple shapes |
| First, expanded | 0.1.2 | Missing parts added, vessels joined up |
| Second | 0.1.3 to 0.3.3 | Main organs and bones resculpted, no longer cutting through each other |
| Third | After 0.3.3 | Redone from scratch, for people and animals |

Each picture shows 0.1.0, 0.1.2, 0.1.3 and the third generation (NEW) from left to right, with the same camera and light. Click to enlarge. The third generation is not out yet, so small things may still change.

![Whole body, front](guide/anat/full.webp)

![Whole body, back](guide/anat/fullback.webp)

### In numbers
| Inside one person | 0.1.0 | 0.1.2 | 0.1.3 | Third |
|---|---|---|---|---|
| Parts that can be hurt (left and right counted separately) | 127 | 175 | 176 | 217 |
| Kinds of organ | 16 | 27 | 28 | 31 |
| Kinds of artery | 29 | 33 | 33 | 61 |
| Kinds of vein | 13 | 31 | 31 | 39 |
| Segments used to work out hits | 236 | 443 | 502 | 1,013 |
| Triangles in the model | 21,732 | 51,712 | 83,662 | 78,192 |

The third generation is twice as precise about hits, yet its model uses fewer triangles than the second.
### First generation (0.1.0)
- The brain is an egg, the eyes are two white balls, and the skull is a clear shell with no face.
- Hands and feet are single flat pieces with no fingers or toes.
- The pelvis is a few plates, and the vessels are separate cylinders that do not connect.
- Lungs, heart and liver are ovals that pass through each other.
- There is no large intestine, cerebellum, gallbladder, oesophagus or teeth.
### First generation, expanded (0.1.2)
- Adds the large intestine, duodenum, appendix, gallbladder, oesophagus, thyroid, adrenal glands, ureters and cerebellum.
- Adds teeth, cheekbones, fingers, toes, rib cartilage and the two lowest pairs of ribs.
- The brain gets its folds.
- Vessels become continuous tubes that pulse with the heartbeat in x-ray.
### Second generation (0.1.3)
- Heart, lungs, liver, spleen, stomach and others are resculpted with proper outlines.
- Adds the diaphragm, with the lungs above it and the liver and stomach below.
- Shoulder blades, breastbone, pelvis, jaw and kneecaps get real shapes too.
- Organs no longer cut through each other, and ribs no longer stab the lungs.
- Holding `X` for the large view also arrived in this version.
- The face is still missing: only cheekbones, teeth and a jaw.
### Third generation (after 0.3.3)
The whole body is redone. Positions, proportions and structure follow real anatomy, while surfaces are kept simple on purpose to suit the low-poly look.

![Head, side](guide/anat/head.webp)

![Head, front](guide/anat/headf.webp)

![Brain, eyes and tongue](guide/anat/brain.webp)

**Head**: there is a face at last, with eye sockets, a nasal cavity and an upper jaw. The eyes have irises and the muscles that turn them. The tongue, hyoid bone and larynx are new. The folds of the brain follow the main grooves, so you can tell the frontal and temporal lobes apart.

![Organs](guide/anat/organs.webp)

![Torso, front](guide/anat/torso.webp)

![Torso, back](guide/anat/torsob.webp)

**Organs**: the right lung has three lobes and the left has two, and the windpipe splits in two inside the chest. The large intestine has its row of pouches, and the small intestine is one long coiled tube that fills the belly.

![Skeleton](guide/anat/bones.webp)

![Rib cage and pelvis](guide/anat/cage.webp)

**Bones**: ribs are smooth curves joined to the breastbone by cartilage, and the two lowest pairs float free. Shoulders, knees and hips have cartilage, and the thigh bone has a ball that really sits in the pelvis. The two bones of the forearm are separate, and the small bones of the wrist and ankle are there. The spinal cord runs through the holes in the spine.

![Vessels and nerves](guide/anat/vess.webp)

![Pelvis and lower belly vessels](guide/anat/pelvis.webp)

**Vessels**: for the first time there are arteries for the face, the brain, the spaces between the ribs, the stomach, liver and spleen, the palms and the soles, and a vein over the top of the brain. The vessel you see is the one the bullet is tested against, so the one you cut on screen is the one that bleeds.

**Cuts too**: when a body is severed or cut open, the bones and organs inside are cut at that exact place.
### Animals through the generations
![Large animal: 0.1.0, 0.1.2, 0.1.3 and the third generation](guide/anat/animal.webp)

| Inside one large animal | 0.1.0 | 0.1.2 | 0.1.3 | Third |
|---|---|---|---|---|
| Parts that can be hurt | 54 | 115 | 115 | 164 |
| Segments used to work out hits | 107 | 267 | 267 | 629 |
| Triangles in the model | 23,636 | 63,904 | 63,904 | 62,420 |

Animal heads used to be an egg with two bones attached. The third generation follows the anatomy of a dog: a complete skull with a long muzzle, thirteen pairs of ribs, shoulder blades flat against the chest, and legs that walk on the toes. Small animals were redone as well.
